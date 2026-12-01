# Tokenoptimalizálás

Azon dolgozunk, hogyan lehet a Claude Code-ban kevesebb tokent elhasználni rosszabb válaszok nélkül. Ez az oldal minden technikát nyíltan rögzít, hogy bárki ellenőrizhesse az állításainkat:
- mit csináltunk;
- mit mértünk;
- mibe került;
- mi ment félre.

A módszerek bármely projektre szólnak. A számok az általunk mért projektekből származnak, és példaként vannak jelölve.

| Technika | Állapot |
|---|---|
| [A tudásbázis optimalizálása](#a-tudásbázis-optimalizálása) | **A modban a 0.2.0 óta.** Négy skill és egy oldal a panelen felállítja egy projekt tudásbázisát, felméri, naprakészen tartja és optimalizálja (lásd [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hu.md)). Egy viselkedési teszt valódi kódolási feladatokon a felosztást a minőség szempontjából biztonságosnak találta, a megtakarítása viszont a projekttől függött ([4. példa](#4-példa-viselkedési-tesztek-valódi-kódolási-feladatokon-2026-november)), ennek a repónak a felosztása után pedig egy hét valódi munka a költsége 20%-át takarította meg ([5. példa](#5-példa-egy-hét-valódi-munka-a-felosztás-után-2026-november)), ezért az optimalizáló a felosztás előtt megbecsüli a mérleget ([Az optimalizáló mérlege](#az-optimalizáló-mérlege)). Az alábbi módszer kézzel is működik. Semmi, ami tokenbe kerül, nem fut, hacsak el nem indítod, vagy be nem kapcsolod a két, alapból kikapcsolt beállítás egyikét. |
| [Tokendiéta](#tokendiéta) | **A modban a 0.2.0 óta.** Egy oldal a panelen megméri, mit visz minden kérés, amit egy projekt munkamenetei sosem használnak, gombnyomásra felajánlja a nem használt eszközök és MCP-szerverek kihagyását, és megjelöli azt az agentet, amely újra és újra ugyanabba a hibába fut (lásd [TOKEN_DIET.md](TOKEN_DIET.hu.md)). Modellt nem hív, és tokenbe sem kerül. |
| [Tömörítés küszöbnél](#tömörítés-küszöbnél) | **A modban a 0.2.0 óta.** A kör végén, ha a kontextus elérte a küszöböt (alapból 50%), és 200k tokennel az utolsó padló fölé nőtt, a panel maga tömörít (a 0.2.1 óta alapból bekapcsolva), vagy ha ez a kapcsoló ki van kapcsolva, szól, hogy megéri tömöríteni (lásd [CONTEXT.md](CONTEXT.hu.md)). Valódi átiratok visszajátszása 50%-nál a fő beszélgetések költségének 15–18%-ára tette a megtakarítást, nem számolva azt, amit egy tömörítés elveszít. |
| [Delegálási tippek: modell és effort a részfeladatokhoz](#delegálási-tippek-modell-és-effort-a-részfeladatokhoz) | **Kutatás, lezárva.** Három lépést mértünk meg (2026. november). A modell követi a tippet, amikor delegál, de ritkán delegál, és az egypromptos feladatokon a delegálás semmit nem spórolt. Keresési kérdéseken a kis modell medium efforttal a mércénken belül maradt a nagyhoz képest, a költség 3%-áért. Egy valósághű feladatokon végzett A/B tesztben a modell 60 munkamenetből egyszer delegált, és sem a tipp, sem a mod általi irányítás nem csökkentette a költséget ([Amit az A/B teszt mutatott](#amit-az-ab-teszt-mutatott)). Semmi nem készült el. |

## A tudásbázis optimalizálása

### A probléma

A Claude Code egy projekt utasításfájlját **minden** munkamenetbe betölti: a `CLAUDE.md`-t, és rajta keresztül az `AGENTS.md`-t. Minden általános célú subagent és minden workflow-agent újra betölti. Egy ilyen fájl a projekttel együtt nő, amíg a nagy része már csak néhány feladatra vonatkozik. Az első repóban, amelyet megmértünk, elérte a 91 KB-ot, körülbelül 30 000 tokent, amely minden munkamenetbe és minden agentbe betöltődött.

### A megközelítés

- **Egy kis mag**, amelyre minden feladatnak szüksége van, az utasításfájlban marad.
- **Témafájlok** (`AI/*.md`) veszik át a többit, fájlonként egy téma.
- **Egy térkép** a magban minden témafájlhoz megadja azokat a feladatokat, amelyek előtt kötelező elolvasni.
- **„Mindig”:** néhány szabály, amelyet minden feladatnak be kell tartania, és amely több témát is átszel, egysoros összefoglalót kap a magban, a fájljára mutató hivatkozással.

Hogy a mod skilljei hogyan állítják ezt fel és tartják karban, a [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hu.md) írja le. Ez a fejezet két további dologgal foglalkozik:
- a módszerrel, amellyel egy nagyra nőtt meglévő utasításfájl veszteség nélkül átvihető erre a felépítésre;
- azzal, hogyan dönthető el, hogy megérte-e az átvitel.

### A módszer

1. **Mentés.** Minden futás előbb lemásolja a fájlokat, amelyekhez hozzányúl. Az utasításfájlok gyakran ki vannak zárva a gitből, vagy nincsenek commitolva, így nem lehet a gitre hagyatkozni a visszaállításukhoz.
2. **Leltár előtte.** Bontsd a tudásbázist atomi tételekre, mindegyik egy szabály, döntés, tény, tanulság, eljárás vagy hivatkozás. Minden tételnek van:
   - egymondatos kijelentése;
   - erőssége: kötelező, ajánlott vagy tájékoztató;
   - pontos idézete a forrásból, a sorával;
   - dátuma, döntéshozója és indoka, ha a szöveg megadja őket.

   Egy szkript ellenőrzi, hogy minden idézet szó szerint megvan-e a forrásban, és hogy minden címsor és bekezdés le van-e fedve.
3. **1. fázis: szó szerinti áthelyezés.** A szakaszok változatlanul kerülnek témafájlokba. Csak a mag térképe, egysoros összefoglalói („Mindig”) és munkaszabályai új szövegek. Egy szkript ezután ellenőrzi, hogy a régi fájl minden nem üres sora változatlanul megvan-e az új fájlokban.
4. **Összevetés utána.** Mivel az áthelyezés szó szerinti, minden tétel idézett sora gépiesen megtalálható. A betöltési feltétele a térképből jön:
   - **a magban maradt:** mindig betöltődik;
   - **lefokozva:** csak a triggerére töltődik be;
   - **elérhetetlen:** egyetlen trigger sem vezet hozzá;
   - **elveszett.**
5. **2. fázis: sűrítés, gondosan.**
   - **Ami megy:** az ismétlések, az elavult szöveg, a szakaszokra pusztán a címük alapján mutató hivatkozások és a bőbeszédűség.
   - **Ami marad:**
     - egy tervezési döntés, akkor is, ha a kód megvalósítja, mert a kódból nem látszik, hogy követelmény;
     - minden szabály, szám, feltétel, indok és dátum.
   - **A változásnapló:** minden változás bekerül, a fajtájával, a régi szöveggel szó szerint, az új szöveggel és az okával.
   - **Az ellenőrzés:** egy szkript ellenőrzi, hogy a régi fájlok minden sora vagy megvan még, vagy elszámol vele a napló. Aztán visszajátssza a naplót: minden naplózott változásnak a régi szövegre alkalmazva pontosan az új szöveget kell adnia.
6. **A tudásvizsga.** Ugyanazok a kérdések mennek a régi és az új tudásbázishoz, hogy kiderüljön, a modell még mindig megtalálja és alkalmazza-e a szabályokat (részletek lent).
   - Egy felosztás után megéri a költségét.
   - Egy sűrítés után csak azokon a fájlokon futtasd, amelyek legalább 10%-kal kisebbek lettek.

#### A tudásvizsga

- **Kérdések a régi leltárból:** néhány a magról és minden témafájlról. Az első vizsgánk 60 kérdésből állt, 8 a magról és témafájlonként 4.
  - **Forgatókönyv-kérdések** (44 a 60-ból): egy valósághű kis feladat, amelynek a helyes válasza egy szabálytól függ, anélkül, hogy megneveznénk a szabályt. Például: „egy agent sorához hozzáadod a `started 3m ago` szöveget: milyen színű lesz a `3m` és az `ago`?”
  - **Felidézős kérdések** (16 a 60-ból).
  - Minden kérdéshez tartozik egy megoldókulcs és egy „hibás, ha” feltétel.
- **Két homokozó.** Mindkettő a repó helyi klónja, távoli tároló nélkül. Az egyikben a régi utasításfájl van, a másikban az új mag és a témafájlok.
- **Friss headless munkamenetek.** Minden kérdés mindkét homokozóban egy új `claude -p` munkamenetben fut, kétszer:
  - csak a Read, Grep és Glob eszközök érhetők el;
  - nincs MCP-szerver és nincs mentett munkamenet.

  A munkamenet naplója megmutatja, mely témafájlokat olvasta el a modell.
- **Vak értékelés.** Egy külön munkamenet egy semleges mappában a kulcshoz méri az egyes kérdésekre adott négy választ. Összekevert címkékkel látja őket, és sosem tudja meg, melyik tudásbázis melyiket írta.
- **Visszaesés:** ha a régi tudásbázis átlagban legalább fél ponttal jobb eredményt ér el, a megfelelt 1, a részleges 0.5, a nem felelt meg 0 pontot érve.

### A megtakarítás becslése

A megtakarítás a felosztás előtt megbecsülhető, a projekt saját előzményeiből, modellhívás nélkül. A Claude Code minden munkamenetről helyi átiratot vezet (`~/.claude/projects/<project>/`). Benne minden modellkérés rögzíti a tokenjeit:
- a prompt-cache-be írtakat;
- az onnan olvasottakat;
- a cache nélküli bemenetet;
- a kimenetet.

A becslés visszajátssza ezt a korábbi munkát, mintha már a kisebb mag lett volna a helyén.

- **A betöltésenkénti különbség (Δ):** hány tokennel kevesebbet visz a mindig betöltött rész. A fájlméretek ingyenes becslést adnak; két rövid headless futás, felépítésenként egy, meg is méri.
- **Mely kérések viszik az utasításfájlt:**
  - a fő munkamenet, az általános célú subagentek és a workflow-agentek betöltik;
  - a beépített keresőagentek (például az Explore és a Plan) és az útmutató agentek nem.
- **Írás vagy olvasás:**
  - Hidegindításkor a fájl a cache-be íródik. Ide tartozik egy új munkamenet vagy agent, a tömörítés utáni első kérés és a lejárt cache. Egyórás élettartammal egy írás a bemeneti ár kétszeresébe kerül.
  - Minden más kérésnél olvasódik, a bemeneti ár kis töredékéért.
  - Minden kérés használati adataiból kiderül, melyik történt.
- **Az advisor** a továbbított átiratot cache nélkül olvassa, így minden konzultáció az advisor modell bemeneti árán fizet a fájlért.
- **Ami visszajön:**
  - A témafájlok, amelyeket egy feladat elolvas, az adott kontextus hátralévő részében benne maradnak.
  - Az olvasásuk plusz köröket vehet igénybe, és minden plusz kör újraolvassa az egész kontextust.

**Előzmények nélkül** (egy új projektnél, vagy egy másik projektből másolt utasításfájlnál) nincs mit visszajátszani. A felmérés ilyenkor ezt mutatja:
- az eseményenkénti nyereséget: egy cache-elt kérés, egy hidegindítás, egy új agent, egy advisor-konzultáció;
- általános példamunkameneteket, példaként jelölve.

Azt is jelzi, hogy még nincs projektadat, és hogy néhány nap munka után érdemes valódi becslést futtatni.

#### Példa: az első repó

Ez előrevetítés, nem mérés. A repón a felosztás előtt végzett két nap munkát veszi ($497 API-árakon), és a felosztás utáni fájlméretekkel számolja újra.

| Kontextusonként olvasott témafájlok | Nettó megtakarítás | Addig marad pozitív, amíg az olvasások kevesebbet tesznek hozzá, mint |
|---|---|---|
| egy sem (a felső határ) | 6.0% | 12.8% több kör |
| 2 | 5.0% | 10.7% több kör |
| 4 | 4.0% | 8.6% több kör |
| mind a 13 | −0.2% | soha: plusz körök nélkül is veszít |

- **A felső határ tokenben:**
  - 18%-kal kevesebb cache-írás;
  - 6.5%-kal kevesebb cache-olvasás;
  - 6.8%-kal kevesebb cache nélküli advisor-bemenet.
- **A hosszú fő munkamenetek keveset nyernek.** A kontextusuk több százezer tokenre rúg, így 30 000-rel kevesebb csak kis hányad, és a cache-olvasás olcsó.
- **A hidegindítások nyernek a legtöbbet:** új agentek, headless futások, lejárt cache. A vizsga rövid headless futásaiban az új felépítés kérdésenként 44%-kal kevesebbe került.
- **Minden témafájl elolvasása veszteséges.** A felosztás csak akkor éri meg, ha a triggerek pontosak.
- **A nettó eredmény két dologtól függ, amelyet valódi munkán még nem mértünk:**
  - hány témafájlt olvas egy kontextus;
  - hány kört tesz ez hozzá.

  Egy későbbi mérés valódi munkameneteken, az új felépítéssel, felváltja ezeket a feltevéseket. Mint minden becslés itt, ez is csak akkor fut, ha kéred. Egy héttel a felosztás után meg is történt: [5. példa](#5-példa-egy-hét-valódi-munka-a-felosztás-után-2026-november).

### Amit tanultunk (és amit egy eszköznek tennie kell)

1. **Előbb szó szerint helyezd át, később sűríts.** Egy szó szerinti áthelyezésről szkript bizonyíthatja, hogy veszteségmentes: az első felosztásunkban 502-ből 502 sor. Az átfogalmazás így nem bizonyítható, ezért az a második lépés, változásnaplóval, miután az első fázist jóváhagyták.
2. **Mindig ments.** Az első projektünkben az utasításfájlok ki voltak zárva a gitből, így a git nem állította volna vissza őket.
3. **Adj a leltár értékelőinek egyetlen szempontrendszert.**
   - A hat értékelőnk, amelyek mindegyike a saját szeletén dolgozott, a hasonló leíró szöveg 12% és 85% közötti részét címkézte „kötelező”-nek, így a számok nem voltak összevethetők.
   - Az egész újraértékelése egy menetben, egyetlen szempontrendszerrel és közös példákkal, megoldotta: 703 kötelező, 4 ajánlott, 254 tájékoztató.
4. **A „0 elérhetetlen” semmit nem bizonyít**, ha a térkép és a fájlok ugyanabból a listából jönnek: minden fájl eleve elérhető. Csak a viselkedési tesztek mutatják meg, hogy egy trigger működésbe lép-e egy valódi feladatnál.
5. **Ellenőrizd az összefoglaló sorokat.** A mag egysoros összefoglalói új szövegek. Az első hét közül kettő pontatlan volt a forráshoz képest. Az általuk tévesen visszaadott szabályok:
   - a modellnevek és a jelek nem fordítandók;
   - három időjárásjel az ismert kivétel az egycellás szabály alól.
6. **Egy triggert a témája szerint nevezz meg, ne csak a fájljai szerint.**
   - A vizsgánk két olyan triggert talált, amely fájlokat nevezett meg, de a témát nem. Egy kérdés az értesítések naplózásáról sosem nyitotta meg az értesítések fájlját, így a modell nem ismerte azt a szabályt, amely épp azt a hookot tiltja.
   - Mindkét trigger kibővítése megoldotta.
   - Egy több témát átszelő, drágán megszeghető szabálynál egy egysoros „Mindig” összefoglaló a magban akkor is működött, amikor a témafájlt nem nyitották meg.
7. **Egyetlen pontszám elrejthet egy tudáshiányt.**
   - Egy kérdésen mindkét változat elbukott a szigorú kulcson. A régi azonban idézte a tiltó szabályt, és jelezte az ütközést, az új viszont egyáltalán nem ismerte a szabályt.
   - Két dolgot értékelj külön: **ismeri-e** a válasz a szabályt, és **betartja-e**.
   - Ha a feladat ütközik egy szabállyal, az ütközés jelzése és a rákérdezés helyesnek számít.
8. **A vizsga a tudásbázis és a kód közti eltérést is megtalálja.**
   - A vizsgánkban az új változat megnyitott egy tesztet, és beszámolt arról, mit csinál valójában: 7 szélességet tesztel. Az utasításfájl azt mondta, „minden szélesség 36-tól 120-ig”, és a régi változat ezt ismételte.
   - Visszaesésnek tűnt. Hibás szabály volt, és kijavítottuk a szöveget.
   - Egy eszköznek az ilyen eseteket külön kategóriaként kell jelentenie: a tudásbázis és a kód nem egyezik.
9. **Az értékelés zajos.** Ugyanazt a választ egyszer „megfelelt”, egyszer „részleges” minősítéssel értékelték, attól függően, milyen válaszok mellett került sorra. Ismételj meg minden kérdést, változatonként legalább kétszer, és csak akkor számíts visszaesést, ha következetes.
10. **A futtatónak pontosan be kell tartania a költségkeretet.**
    - Az első újrafuttatásunk kétszer számolta a korábbi futások költségét, és egy futás után leállt. Kijavítottuk.
    - Ha minden első próba lefut a második próbák előtt, egy költségkeret miatti leállás után is minden kérdésre lesz egy válasz mindkét változatban.
11. **Homokozóban kísérletezz.** Távoli tároló nélküli helyi klónokat használj, MCP-szerverek nélkül és csak olvasó eszközökkel, hogy egyetlen tesztmunkamenet se tudjon pusholni, posztolni vagy bárhová írni.
12. **A subagentek nem helyettesíthetik a friss munkameneteket.**
    - Egy subagent a szülő mappájában dolgozik, úgy kapja az utasításokat, ahogy a szülő, és örökli a nézőpontját.
    - Csak egy külön headless munkamenet mutatja meg, hogyan viselkedik egy új munkamenet egy adott tudásbázissal, és csak az jelenti a pontos tokenjeit és költségét.
13. **Légy őszinte a megtakarítással kapcsolatban.**
    - A fő beszélgetésben az utasításfájl a cache-ből olvasódik, ami kérésenként egy cent töredékébe kerül, így ott kicsi a megtakarítás.
    - Nagyobb ott, ahol sok agent indul, vagy a cache kihűl, és minden munkamenet kontextusbeli helyet nyer.
    - Minőségi javulást nem ígérünk.
    - Előfizetésnél nem tudjuk megmondani, mennyivel lassabban fogynak a limitek.
14. **A nagy nyereség a felosztás. A sűrítés korrekció.**
    - Mindkét mért projektünkben a felosztás 86%-kal és 69%-kal csökkentette a mindig betöltött szöveget.
    - A gondos sűrítés 0.6%-ot és 2.2%-ot hozott.
    - Az értéke a helyesség: eltűnik az elavult szöveg, az ellentmondás és a rossz hivatkozás.
15. **Ezért ebben a sorrendben dolgozz:**
    1. felmérés;
    2. felosztás, ha a mag a méretkorlátja fölött van, és nagy része csak egyetlen témához tartozik;
    3. aztán rendrakás, kézzel vagy vezetve.
16. **Egy térképsorért minden munkamenetben fizetsz.** Csak a fájlt és a triggerét add meg benne. Az egyik felosztásunkban a soronkénti leírás hét sorra 6 KB-ba került.
17. **Játszd vissza a változásnaplót.** Egy sorellenőrzés nem veszi észre a sorokon átnyúló változást. Ha minden naplózott változást a régi szövegre alkalmazol, pontosan az új szöveget kell kapnod.
18. **A felosztás nem rontott a minőségen valódi kódolási feladatokon.** Két projekt 22 valódi feladatán és 44 rövid kérdésén a felosztott változat futásonként legfeljebb 0.25-tel több szabályt szegett meg, és egyetlen szabályt sem tévesztett el következetesen. Két triggere nem lépett működésbe egy olyan feladatnál, amelyet le kellett volna fednie; pontosítottuk őket, és egy újrafuttatás mindkét fájlt elolvasta.
19. **Hogy a felosztás spórol-e pénzt, az attól függ, mit olvas vissza egy feladat.** A megtakarítás az, ami kikerül a magból; a költség az, amit egy feladat visszaolvas, plusz egy kör minden elolvasott fájlért. Ahol 136 KB került ki a magból, a valódi feladatok 20%-kal kevesebbe kerültek. Ahol 35 KB került ki a magból, és két kis fájlját minden futásban elolvasták, 15%-kal többe kerültek.
20. **Tartsd a magban, amire a legtöbb feladatnak szüksége van, és a kis, együtt olvasott fájlokat vond össze egybe.** Egy kis fájl, amelyet minden feladat elolvas, semmit nem spórol: végül úgyis a kontextusba kerül, és ráadásul egy körbe is kerül.

### 1. példa: az első felosztás (ez a repó, 2026. november)

> Ez a repó az utasításfájljait, a témafájljait és az optimalizálás munkamappáját helyben tartja (ki vannak zárva a gitből), így az itt említett fájlok nincsenek fent a GitHubon. Ez szokatlan: a legtöbb projekt a repóban osztja meg a tudásbázisát, és a mod initje is alapból így tesz.

Minden szám egyetlen repóból származik, Claude Opus 5.5-tel, a felhasználó beállításaival, API-árakon. Előfizetésnél ugyanez a munka ehelyett a használati limitekbe számít bele.

| | Előtte | Utána |
|---|---|---|
| Mindig betöltött utasításfájl | 91 340 bájt | 12 740 bájt (mag) és 13 témafájl, egyenként 3–11 KB |
| Egy minimális headless futás prompttokenjei | 71 962 | 42 031 (**betöltésenként 29 931-gyel kevesebb**) |
| Vizsgapontszám, a fenti tanulságokban leírt javítások után | 0.96 | **1.00** |
| Vizsgaköltség kérdésenként (átlag) | $0.214 | **$0.12** (44%-kal kevesebb), 3.1 helyett 5.5 körrel |

- **A prompttoken-szám bruttó felső határ.** Mindkét oldalon egy-egy futásból származik. A betöltésenkénti nettó megtakarítás körülbelül 29 900 token, mínusz az, amit a feladat a témafájlokból elolvas.
- **A Claude Code a prompt-cache-t egyórás élettartammal írja.** Opus 5.5-ön ez millió tokenenként $8, a bemeneti ár kétszerese. Egy futás költsége centre egyezett ezzel. Egy hidegindítás így a kisebb maggal körülbelül $0.24-dal kevesebbe kerül.
- **A modell a futások 74–76%-ában elolvasta azt a témafájlt, amelyhez a kérdés tartozott.** Ahol nem, ott többnyire így is helyesen válaszolt a magból vagy a kódból.
- **A vizsga 60 kérdése rövid kérdés–válasz feladat.** Egy hosszú munkamenet más arányt mutathat.

**Mibe került kideríteni:**
- **A leltár:** hat párhuzamos agent, összesen körülbelül 796 000 token, több, mint a korábbi becslésünk egy teljes futásra.
- **Az erősség újraértékelése egy menetben:** körülbelül 164 000 token.
- **A vizsga megírása:** körülbelül 203 000 token.
- **A két mérőfutás:** $0.62.
- **A vizsga:** körülbelül $45, beleértve a futásokat, az értékelést, egy füstpróbát és egy hibás újrafuttatási kísérletet, amelyet elvetettünk.

**A leltár és a vizsga egyszeri költsége valós.** Hogy az optimalizálás megtérül-e, azt valódi munkán kell megmérni, nem feltételezni; egy hétnyi ilyen munkát az [5. példa](#5-példa-egy-hét-valódi-munka-a-felosztás-után-2026-november) mér meg.

### 2. példa: ugyanannak a tudásbázisnak a sűrítése (2026. november)

Két nappal a felosztás után a tudásbázis 115 KB-ra nőtt. Lefuttattuk rajta a 2. fázist, gondosan, ahogy [a módszer](#a-módszer) leírja, egy homokozóbeli másolaton: fájlonként egy modellhívás, mindegyik visszaadta az új szöveget és a változásnaplóját.

Az eredmény:
- **44 változás:** 16 hivatkozás most már fájlt nevez meg, 14 ismétlés helyére a szabályt tartalmazó fájlra mutató hivatkozás került, 9 elavult és 5 bőbeszédű szakasz.
  - Az egyik elavult szakasz valódi hiba volt a magban: még az egyik nyelv hozzáadása előtti nyelvszámot tartalmazta.
- **Csak 0.6%-kal kisebb** (654 bájt a 114 KB-ból). A mag egyáltalán nem lett rövidebb. A nyereség a minőség, nem a token.
- **A tudásbázis felmérése ezt előre jelezte.** Ez a felmérés ma a `forge-kb-check` skill (lásd [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hu.md)). A magra adott ítélete „kézzel rendet tenni” volt, nem „bontsd szét” vagy „sűrítsd”.
- **Az 1 162 leltártételből 28-nak a megfogalmazásához nyúltunk.** Egy független menet 27-et megtalált közülük az új szövegben, átfogalmazva vagy összevonva. A 28. egy történeti mondat volt, szándékosan eltávolítva és naplózva. Egyetlen szabály sem gyengült.
- **A teljes vizsgát kihagytuk.** A saját szabályunk szerint csak a legalább 10%-kal kisebb fájlokon fut, és egy sem lett az.
- **A költség:** $7.90 (a felosztás óta hozzáadottak leltára $1.45, a sűrítés $5.56, a független ellenőrzés $0.89).

**Amit tanultunk:** egy frissen felosztott, kézzel karbantartott tudásbázis sűrítése keveset hoz. Azt vártuk, hogy egy hosszú ideje ellenőrzés nélkül nőtt tudásbázison megéri. Egy második, nagyobb projekten sem érte meg (lent).

### 3. példa: egy második, nagyobb projekt (2026. november)

Ugyanezeket a lépéseket kipróbáltuk egy második, nagyobb projekt másolatán. Ez magánprojekt, ezért itt csak számokat adunk meg; a fájljai, leltárai és jelentései a homokozóban maradnak. A magját alkotó utasításfájl 50.8 KB-ra nőtt, a 15 KB-os alapértelmezett méretkorlát 3.3-szorosára. A témafájljaiban további 1.56 MB volt.
- **1. fázis a magon** (szó szerinti áthelyezés új témafájlokba):
  - A felosztási térkép a tudásbázis-felmérés két futásából jött, összevonva és egyetlen modellhívással véglegesítve. Aztán egy szkript áthelyezte a szöveget.
  - **A mag 50.8 KB-ról 15.5 KB-ra csökkent (−69%).** Hét új témafájl vette át a többit, és egy sorellenőrzés mind a 368 sort megtalálta.
  - A felmérés ítélete „bontsd tovább”-ról „tegyél rendet”-re változott.
- **Egy hiba útközben.** Az első próbánkban a mag 19.3 KB lett, mert a térkép minden új sora hosszú leírást hordozott: hét sorra 6 KB. Egy térképsorért minden munkamenetben fizetni kell, ezért most már csak a címet és a triggert tartalmazza.
- **2. fázis, gondosan, egy 25 KB-os témafájlon: csak 2.2%-kal kisebb.**
  - 7 változás: 3 ismétlés és 4 elavult szakasz. Az egyik valódi ellentmondás volt: egy régi szabály egy későbbi döntéssel szemben, amelyet a felmérés is jelzett. A későbbi döntés maradt, és a változást naplóztuk.
  - A fájl 216 leltártételéből 9-nek a megfogalmazásához nyúltunk: 7 megvan, 2-t szándékosan eltávolítottunk.
- **Jobb ellenőrzés.** A sorellenőrzésünk 3 sort naplózatlannak jelölt. Mindegyiknek csak a vége változott, és a naplózott változás több soron át nyúlt. Ezért most a naplót is visszajátsszuk. Pontosan az új szöveget adta, itt és az első repó mind a 14 fájljánál.
- **A költség:** $4.73 (a felosztási térkép $1.06, a felmérés $0.45, a 2. fázis $3.22).

**Amit mindkét projekt mutat:**
- a felosztás hozta a nagy nyereséget: itt a mindig betöltött szöveg −69%-a, az első repóban −86%;
- a gondos sűrítés tokenben mindkettőben keveset hozott (0.6% és 2.2%).

A fenti 14–17. tanulság ebből a két projektből származik.

### 4. példa: viselkedési tesztek valódi kódolási feladatokon (2026. november)

Az 1. példa vizsgája rövid kérdéseket tett fel. Ez a teszt ugyanannak a tudásbázisnak mindkét felépítését valódi kódolási feladatok elé állította: ugyanaz a commit, ugyanaz a prompt, Claude Opus 5.5 high efforttal, minden feladat felépítésenként kétszer, minden futás egy friss headless munkamenetben, a saját git worktree-jében.

- **A két felépítés:**
  - **egy fájl:** a mag, mögé szó szerint hozzáfűzve minden témafájl; egy sorellenőrzés igazolta, hogy minden sor megvan;
  - **felosztott:** a mag a térképével, mellette a témafájlok.
- **Amit mértünk:**
  - **Működik-e:** a projekt saját ellenőrzései (itt típusellenőrzés, validálás és 711+ teszt; a második projektben a buildje és a tesztjei).
  - **Betartotta-e a szabályokat:** feladatonként 8–12 szabály listája, a futások előtt megírva, egy vak modellhívással értékelve, amely véletlen betűk alatt látta a diffeket.
  - **Mibe került,** és a futás legnagyobb kontextusa.
  - **Mely témafájlokat olvasta el.**
- **Az ítélet szabályát előre rögzítettük.** A felosztás akkor „éri meg”, ha futásonként legfeljebb 0.5-tel több szabályt szeg meg, egyetlen szabályt sem téveszt el következetesen (mindkét futásában megszegi, miközben az egyfájlos változat egyikben sem), nem működik rosszabbul, és nem kerül többe.

| | Ez a repó | A második projekt |
|---|---|---|
| Mag, egy fájl / felosztott | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Kikerült a magból | 136 KB | 35 KB |
| Rövid kérdések (költség) | −44% (a vizsga, 1. példa) | −18%; mindkét felépítés 1 gyengébb választ adott a 22-ből |
| Valódi feladatok | 3 feladat × 2 felépítés × 2 futás | 2 feladat × 2 felépítés × 2 futás |
| Valódi feladatok, költség | **−20%** | **+15%** |
| Valódi feladatok, legnagyobb kontextus | −29% | +9% |
| Futásonként megszegett szabályok, felosztott mínusz egy fájl | +0.17 | +0.25 |
| Következetes tévesztések | nincs | nincs |
| Működik | mind a 12 futás minden ellenőrzésen átment | minden futás „jó” értékelést kapott |
| **Ítélet** | **megéri** | **nem éri meg, pusztán a költség miatt** |

**Miért fordult meg a költség:**
- Ebben a repóban egy feladat 4 vagy 5 témafájlt olvasott el, 27–46 KB-ot, jóval kevesebbet, mint a 136 KB, amelyet a felosztás kivett a magból.
- A második projektben csak 35 KB került ki a magból. Egy backendfeladat 6 vagy 7 fájlt olvasott vissza, egyenként, és 12–22 további körre volt szüksége. Minden kör újraolvassa a cache-elt kontextust: 1.0 millió helyett 1.35 millió cache-elt token.
- Két kis, egyenként körülbelül 3 KB-os szabályfájlt mind a négy felosztott futás elolvasott, backend és frontend egyaránt. A gyakorlatban minden feladatnak szüksége van rájuk; a magban kevesebbe kerültek volna.
- Rövid kérdéseken a felosztás mindkét projektben olcsóbb volt, mert kevés a kör, és minden hívás a kisebb magot viszi.

**Két trigger elmaradt, aztán kijavítottuk.** Ebben a repóban két témafájlt nem olvasott el a hozzájuk tartozó feladat egyik futása sem: az egyik feladat egy meglévő hookot módosított anélkül, hogy újat adott volna hozzá, a másik egy olyan sort módosított, amelyet a panel második megjelenése is kirajzol. Egyik sem okozott több szabályszegést, mint az egyfájlos változat. Mindkét triggert kibővítettük, hogy megnevezze ezeket az eseteket, és a két feladat újrafuttatása mindkét fájlt elolvasta ($4.10).

**Hibák a mérésben:**
- **Az értékelő levágta a hosszú diffeket.** Az egyik feladat diffjei körülbelül 140 KB-osak voltak, mert egy nyelv szavai egyetlen hosszú sorban állnak, és az értékelőnk 60 KB-nál levágta a bemenetét. Először ennek a feladatnak minden futását 5 megszegett szabállyal értékelte, mert a diff „nem mutatta” a munkát. A futtató most egy hosszú, módosult sort kulcs szerint párosít a régi változatával, és csak a módosult bejegyzéseket mutatja (körülbelül 31 KB, semmi nincs levágva). Azt a feladatot újraértékeltük.
- **Egy gépi ellenőrzés túl szigorú volt.** Módosult nyelvi fájlt várt. Az egyik futás ehelyett egy meglévő szót használt fel újra, amit a vak értékelő joggal elfogadott.
- **Egy próbafutás eredménye a valódi eredmények mappájában maradt,** így a valódi kör kihagyta volna azt a kérdést. A próbafutások most saját mappába írnak.
- **Folyamatbeli megcsúszás, nem tudáshiány:** az újrafuttatásban az egyik futás nem futtatta le a típusellenőrzést az utolsó szerkesztése után, és típushibát hagyott a saját új tesztjében. A szabály, amelyet megszegett, a magban van, mindkét felépítésben.

**A költség:** körülbelül $65 API-árakon: a valódi feladatok és az értékelésük itt $26.0, a második projektben $19.6, a rövid kérdések $13.7, a triggerek újrafuttatása $4.10, az előkészítés körülbelül $1.6.

**Mit jelent ez egy eszköznek:** a felosztás a minőség szempontjából biztonságos, de a megtakarítását a felosztás előtt meg kell becsülni. A becslés azt méri össze, ami kikerül a magból, azzal, amit a projekt feladatai visszaolvasnának. Az a rész, amelyre a legtöbb feladatnak szüksége van, a magban marad, a kis, együtt olvasott részek pedig egy fájlba kerülnek.

### 5. példa: egy hét valódi munka a felosztás után (2026. november)

[A megtakarítás becslése](#a-megtakarítás-becslése) alatti előrevetítésnek fel kellett tételeznie, hány témafájlt olvas egy kontextus, és hány kört tesz ez hozzá. Egy héttel az [1. példa](#1-példa-az-első-felosztás-ez-a-repó-2026-november) felosztása után ennek a hétnek a valódi munkáját visszajátszottuk ebben a repóban a helyi átirataiból, modellhívás nélkül. Minden modelliteráció úgy számít, ahogy lefutott, a maggal és az addig elolvasott témafájlokkal a kontextusában. Vele szemben az egyfájlos mag áll, amely minden iteráción minden témafájlt visz, azon az áron, amelyet az adott iteráció a promptjáért fizetett.

| | Egy hét valódi munka (2026-11-22-től 2026-11-29-ig) |
|---|---|
| A tudásbázist vivő kontextusok | 125: 34 fő munkamenet a tömörítések között, 82 subagent, 9 workflow-agent |
| Modelliterációk | 5 339 |
| A tényleges költségük API-árakon | $603.74, és $22.78 az advisorért |
| Iterációk, amelyek a promptot a cache-be írták | 6.7% (3.4% abban a két napban, amelyet az előrevetítés visszajátszott) |
| Egy fő munkamenet által olvasott témafájlok | átlagosan 2.5, a medián 1; a felükben egy sem |
| Egy subagent által olvasott témafájlok | legfeljebb 1; 91-ből 34-ben egy sem |
| Körök, amelyek csak témafájlokat olvastak | 29, az iterációk 0.5%-a, $3.20 |
| **A felosztás nettó megtakarítása** | **$122.61, a tényleges költség 20.3%-a** (felső határként 32.6%, minden témafájlt a mai méretével számolva) |

- **Az előrevetítés háromszorosa-ötszöröse,** amely 4–6%-ot adott. A különbséget a hidegindítások adják: az új subagentek és egy hosszú szünetben lejárt cache kétszer olyan gyakran írták az egész promptot a cache-be, mint abban a két napban, amelyet az előrevetítés visszajátszott. Egy írás ugyanannyi tokenre 25–40-szer annyiba kerül, mint egy olvasás.
- **Az olvasások kevesek maradtak.** A fő munkamenetek fele egyetlen témafájlt sem olvasott, és a csak témafájlt olvasó körök a munka 0.5%-át tették ki. Az előrevetítés által megnevezett kockázatok egyike sem jelentkezett egy teljes hét alatt.
- **Az arány a munkával mozog.** Hat nap után 23.8% volt. Az utolsó nap hosszú fő beszélgetése, több százezer tokenes kontextussal, a tudásbázist a promptja kis részeként vitte, és tizennégy fordítóagent egy-egy témafájlt olvasott el.
- **A korlátai:** a témafájlok nőttek a hét során, és a méretüket minden pillanatban három mért pont közötti egyenesen becsüljük; a hét nem volt átlagos (sok subagent, élő próbák, fordítások); és a költséget méri, nem a minőséget, amelyet a 4. példa mért.

### Az optimalizáló mérlege

A `forge-kb-optimize` skill (0.2.0) beépíti a 4. példa tanulságát. Mielőtt felosztást javasolna, megbecsüli a mérleget a projekt egy munkamenetére:
- **A minta:** a projekt legújabb 30 kérése, a helyi átirataiból. A modell megmondja, melyik feladat a tervezett fájlok közül melyeket olvasná el; az a feladat, amelynek a szövege semmit nem mond a tárgyáról, kimarad. Rögzített munka nélkül a modell maga ír 15 jellemző feladatot.
- **A nyereség:** minden áthelyezett fájl a tokenjeit spórolja egy olyan munkamenet minden kérésén, amely nem olvassa el.
- **A költség:** egy munkamenet, amely elolvassa, **4 plusz kört** fizet, mindegyik újraolvassa a munkamenet kontextusát; és minden új fájl térképsora minden munkamenetbe betöltődik.
- **A szabályok:** az a fájl, amelyet a feladatok fele elolvasna, a magban marad; a kis, együtt olvasott fájlok eggyé válnak.
- **Az ítélet:** felosztást akkor javasol, ha a nettó megtakarítás eléri annak 10%-át, amibe a mag egy munkamenetnek kerül.

**A kalibráció, ingyen, a 4. példa futásain.** Minden futás a minta egy feladataként számított, azokkal a fájlokkal, amelyeket valóban elolvasott:

| Plusz körök olvasásonként | Ez a repó | A második projekt |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: bontsd szét** | **−4.7%: hagyd így** |
| 6 | +52% | −26% |

- A 4 a legkisebb egész szám, amely mindkét projektnek a mért előjelét adja. Maguk a futások olvasásonként 1.8 és 2.9 plusz kört vettek igénybe.
- A szabályokat alkalmazva a második projekt a magban tartotta a két mindig olvasott szabályfájlját, és nem javasolt felosztást. Ennek a repónak mindhárom kódolási feladata a panelt módosította, így három témafájlt minden futás elolvasott, és a szabályok a magban tartották volna őket.
- **A valódi munkából vett minta számít.** Ennek a repónak a saját rögzített munkameneteiben (24 darab) egyetlen témafájlt sem olvasott el a munkamenetek 21%-ánál több. Három feladat, amely mind ugyanahhoz a területhez nyúl, gyenge minta.

**A validálás** (headless futások, $3.23):

| Eset | Eredmény |
|---|---|
| Ennek a repónak a régi, egyfájlos magja (91 KB) | „bontsd szét”, +49.6%: a mag 89.5 → 10.3 KB, 8 új fájl; az írás 509-ből 509 sort helyezett át szó szerint |
| A második projekt eredeti magja (50.8 KB) | „hagyd így”, +6.2%: a szabályok, amelyekre minden feladatnak szüksége van, a magban maradtak; a tanács a méretkorlát megemelése |
| Egy kis, rendezett tudásbázis (2.9 KB) | nincs mit szétbontani; a teljes menet nem talált javítanivalót |
| Ennek a repónak a felosztott tudásbázisa | a rendrakás a felmérés 4 elavult hivatkozását 2 javítással rendbe tette; a napló pontosan visszajátszódott |

A futások négy kis hibát mutattak, ezeket kijavítottuk: egy szkript rossz shell-eszközön keresztül indult, egy subagent olvasás helyett shell-parancsot próbált, egy üres javításlistához homályos üzenet tartozott, és egy lista egy hosszú sornak csak az első 80 karakterét mutatta, így a közepén lévő változás nem látszott.

**A méretkorlátjuk fölötti témafájlok (0.2.1).** A második projekten a felosztás után a mag rendben volt, de a témafájljai 1.7 MB-ra nőttek, közülük 14 a 25 KB-os méretkorlátja fölött, és egyetlen gomb sem nyúlt hozzájuk. Az optimalizáló most ezeket is szétbontja, egy szinten és szakaszok szerint, ahogy egy munkamenet először kézzel tette a felhasználó kérésére. Amit a projekt, valamint a validálás és az élő próba egy, a kézi bontás előtt készült másolaton mutatott:
- **A mag helye számít.** A másolaton az első terv megtartotta a kézi bontás minden áthelyezését, és sokkal tovább ment: 62 új fájl, amelyek térképmondatai a magot a méretkorlátja fölé vitték volna. Négy tétele íródott be. Azóta a modell megtudja, mennyi hely van a magban, és a következő terv 7 új fájlt javasolt: a mag 19.1-ről 19.6 KB-ra nőtt, a 20 KB-os korlátján belül. A korlát fölötti 13 fájlból 5-öt szétbontott, 8-at pedig egészben hagyott, mindegyiket az okával (egy szakasz alszakasz nélkül, vagy egyetlen rögzített munkamenet sem olvasta).
- **Egy témafájl bontása tokenben keveset hoz.** Egy témafájlért csak akkor fizetsz, ha egy feladat elolvassa. Mind az 5 bontás becslése kis veszteség volt, munkamenetenként 8k és 128k token között ($0.00–0.03), és csak a méretkorlát miatt került javaslatra. A méretkorlátnak mégis megvan az oka: a Claude Code Read eszköze egyszerre körülbelül 25k tokent ad vissza, így egy nagyobb fájlt sosem olvas el egészben.
- **A felmérés körbe-körbe járt.** A projekten, a kézi bontás után, 67 ismétlést számolt: 42 olyan címsor volt, amelyet egy bontás szándékosan a helyén hagy, 4 az új fájlok fejsora, 1 egy áthelyezett szakasz mutatója, 19 azonos formájú bejegyzés, amelyeket a rendrakás már kétszer megtartott, és 1 valódi ismétlés, szándékosan megtartva. A felmérés most kihagyja a címsorokat és a fejsorokat, és egy találat, amelyet a rendrakás megtart, rögzítésre kerül, és kimarad az ítéletből, amíg a szövege nem változik. A másolaton, a javítások után, az ítélet egy rendrakással beállt.
- **Egy kör, nem kettő.** Az első élő terv a bontása után 5 fájlt a korlát fölött hagyott, így a következő felmérés újabb tervet kért. Az a bontás, amely egy fájlt a korlát fölött hagy, most vagy tovább osztja, vagy megmondja, miért marad az a fájl egészben, az a bontás pedig, amelyet a felhasználó kihagy, egészben hagyottként rögzül.
- **A költség:** a validálás egy másolaton $11.21 volt headless futásokban; az élő próba körülbelül $5.

### A kísérlet korlátai

- **Egy modell.** A vizsga rövid kérdéseket tett fel; a viselkedési teszt (4. példa) valódi kódolási feladatokat adott, de projektenként csak 2 vagy 3 feladatot, mindegyiket felépítésenként kétszer futtatva.
- **A vizsga csak az első repón futott.** A második projektet gépi ellenőrzés és egy független modellmenet vizsgálta, és részt vett a viselkedési tesztben.
- **A 2. fázis lefutott**, gondosan, az első repó felosztott tudásbázisán és a második projekt egy témafájlján.
- **A megtakarításbecslés a korábbi munka előrevetítése,** nem az új felépítéssel végzett munka mérése.
- **Az értékelő maga is modell.**
- **Az optimalizáló mérlegét két projekten** és néhány futáson kalibráltuk. Egy felosztás után a felmérés „Topic file reads” szakasza méri a valódi olvasásokat.
- **Következik:** valódi munkamenetek az új felépítéssel, a helyi átiratokból mérve.

### Hová kerülnek az adatok

- **Minden a gépeden fut,** a saját Claude Code-odon keresztül. A modellhívások azok, amelyeket a Claude Code indít helyetted; a mod semmit nem küld máshová.
- **A megtakarításbecslés** csak a Claude Code helyi átiratait olvassa a projektről, és modellhívást nem indít.
- **A mentések, leltárak, jelentések, becslések és vizsgaeredmények** a projektben maradnak (`AI/.kb/`).
- **Az eljárás semmit nem commitol és nem pushol.**
- **Ugyanez érvényes a mod skilljeire** (lásd [PRIVACY.md](../PRIVACY.md)).

## Tokendiéta

### A probléma

Minden kérés nemcsak a beszélgetést viszi, hanem a munkamenet eszközeit is: a beépített eszközök leírását, egy sort minden igény szerint betölthető eszközhöz (a legtöbb MCP-szerver eszközei ilyenek), az MCP-szerverek utasításait, a skillek listáját, az egyéni agenteket. A prompt-cache ezt az első kérés után olcsóvá teszi, nem ingyenessé: minden kérésnél a cache-ből olvasódik, újra beíródik, valahányszor egy munkamenet vagy egy agent indul, vagy a cache lejár, és minden subagent a saját példányát viszi. Egy adott projektben jó részét sosem használják.

### Amit először mértünk

A Claude Code helyi átiratai a beszélgetés mellett minden kérés felépítését is rögzítik: a rendszerblokkjait, a teljes eszközlistáját és a csatolt listáit. Így ingyen, API-kérés nélkül mérhető, mit visz egy projekt, és mit használ.

Az általunk mért repóban (30 interaktív munkamenet tíz nap alatt, körülbelül 12 900 kérés) a legújabb kérés ezt vitte:

| Amit minden kérés visz | Méret | Sosem használták ezekben a munkamenetekben |
|---|---|---|
| Az eszközök sémái (21) | ~24.2k token | 4 beépített eszköz, ~3.6k token |
| Az igény szerint betöltött eszközök listája (366 név) | ~3.9k token | 15 teljes MCP-szerver, körülbelül 110 eszköz, ~1.2k token |
| Az MCP-szerverek utasításai (5) | ~2.2k token | mindegyik |
| A skillek listája (47) | ~6.1k token | 42 közülük |
| Az egyéni agentek listája (7) | ~1.1k token | a legtöbbjük |

Kérésenként körülbelül 4.8k token lett volna biztonságosan kihagyható (a nem használt beépített eszközök és a nem használt szerverek sorai), a szerverek utasításaival együtt körülbelül 7k. Heti körülbelül 9 000 kéréssel és a használt modell cache-olvasási árán ez nagyjából heti $9–13, plusz munkamenetenként egy cache-írás. Ez alsó becslés: a subagentek ugyanezeket az eszközöket viszik.

Ugyanezekből az átiratokból az is látszik, milyen gyakran ragadt be egy agent: ugyanazon a gépen 24 projekt 142 interaktív munkamenetén a hurokszabályunk visszajátszása **10 munkamenetenként 0.28 „beragadtnak tűnik” ablakot** jelzett. A négyből három valódi volt (ugyanaz az MCP-időtúllépés négyszer-ötször), egy határeset. És szinte egyetlen tanulásra érdemes környezeti tényt sem talált (egy hiányzó program és a működő forma): egyet sem erősített meg három munkamenet. A minta egyetlen gondos ember munkája, többnyire nagy modellen; mások mindkettőből többet láthatnak.

Ezért az építés előtt döntési számokat rögzítettünk: a hurokjel csak 10 munkamenetenként egy beragadt ablak fölött kap hangot és értesítést, a környezeti tények pedig csak akkor készülnek el, ha az öt vagy több munkamenettel rendelkező projektek harmadában kialakulnak. Egyik sem teljesült: csak a hurokjel számlálója készült el, a tények várnak.

### Mit tesz a cache-sel egy eszköz kihagyása

Headless futásokkal ellenőriztük, kis modellen, összesen körülbelül $0.04-ért:

- **Egy mod ki tud venni egy eszközt a munkamenetből** (a `tool.list` hookjával): a következő kérés 3 sémával kevesebbet visz, egy MCP-szervernél pedig az eszközei sorait az igény szerinti listában (111 helyett 92 név). A szerverek utasításai maradnak: azok csak mérhetők.
- **Egy futó beszélgetés a már deklarált eszközeit** a következő tömörítéséig megtartja, és a cache-e megmarad. A csak listázott eszközök a következő körben kikerülnek a listából, egy rövid, a beszélgetéshez fűzött megjegyzéssel, nem újraírással.
- **Egy folytatott beszélgetés sem írja újra** a cache-ét.
- **Az igény szerinti lista egy sora 10–11 tokenbe kerül** (40–45 karakter).

Ezért az eszközök csak gombnyomásra maradnak ki, és az oldal jelzi, hogy a változás a következő munkamenettől vagy tömörítéstől érvényes.

### Mikor javasol egy eszközt

Egy eszközt csak akkor javasol, ha utolsó használata óta legalább 10 interaktív munkamenet, legalább 14 nap alatt megvolt nélküle; egy ritka, de nehezen nélkülözhető eszköz ennek háromszorosát kéri. A munkafelületet, a felhasználó saját eszközeit és a webet sosem javasolja.

**Egy tanulság az építésből:** a mérés a legújabb 30 munkamenetet tartja meg, egy forgalmas projekt pedig körülbelül egy hét alatt megtölt 30 munkamenetet (a mi repónkban tíz nap alatt, egy másikban nyolc alatt). Így a „14 nap” sosem teljesülhetett volna, és soha semmit nem javasolt volna. A teljes előzmény túl nagy ahhoz, hogy újra és újra beolvassuk (projektenként több száz megabájttól néhány gigabájtig terjedő átirat). A javítás ehelyett kis nyilvántartást vezet: minden beolvasott munkamenetet a napjával, és minden eszköz utolsó használati napját, 60 napig. Ugyanaz a növekményes olvasás tölti fel, és lehetővé teszi, hogy a bizonyíték több napot fedjen le, mint az ablak. Friss telepítésnél az első javaslat akkor jön, amikor két hétnyi előzmény összegyűlt.

**Amit élesben láttunk:**

- A mérés 362 MB átiratot olvasott be körülbelül két másodperc alatt; a következő olvasás, amikor nem volt semmi új, azonnali volt.
- Egy kihagyott eszköz eltűnt egy új munkamenet eszközlistájáról: a motor naplója `6 removed` sort írt, és a kontextusbontás MCP-eszközszáma a kihagyott szerver öt eszközével csökkent.
- Egy kapcsoló azonnal hat: kihagyott eszközök mellett egy mod indulása vagy újratöltése újra lekéri a motortól a munkamenet eszközeit; a szám oda-vissza változott a két érték között, ahogy a kapcsolót forgattuk.
- Két motorviselkedés formálta a kódot: a motor körönként legfeljebb egyszer kéri le az eszközlistát, így egy kihagyás után azonnal visszaadott eszköz csak a következő körben tér vissza; és egy mod saját eszközlista-olvasása kihagyja a mod saját hookját, így a mérés maga veszi ki a nyilvántartásából a kihagyott eszközöket.

### Szabályok bizonyítékai a tudásbázisban

A tudásbázis tanulása mostantól egy parancsról vagy a környezetről szóló szabályhoz detektort adhat: mintákat a shell-parancsokon és a kimenetükön arra, mikor számít a szabály, mikor teljesült, és mikor nem. A tanulás szkriptje csak ott fogad el egy detektort, ahol az a projekt legalább két munkamenetében teljesült, a felmérés pedig mindegyiket a legújabb 30 interaktív munkameneten számolja (lásd [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hu.md#szabályok-bizonyítékai)).

Egy fizetős validálás egy csapdát tartalmazó kis projekten (összesen $0.76, 2026. november): két munkamenet kis modellen olyan paranccsal futtatta a teszteket, amely ott elbukik, és megtalálta a működő formát; a tanulás nagy modellen megírta a bejegyzést a bizonyítékával és egy detektorral, a szkript pedig négy munkamenet alapján elfogadta. A skill első megfogalmazása a detektor „ellentmondás” mintájává épp azt a hibát tette, amely a szabályt megtanította, holott az megerősíti a szabályt; a megfogalmazást kijavítottuk, és egy újrafuttatás helyes detektort adott. Amikor a munkamenetek nem futottak csapdába, a tanulás semmit nem írt, ahogy a mércéje mondja.

### Amit nem tesz

Modellt nem hív, gombnyomás nélkül semmit nem változtat, sosem nyúl egy futó beszélgetés eszközeihez, nem ír miattuk fájlt, és sosem állít le agentet. Hogy mit olvas és mit őriz, a [PRIVACY.md](../PRIVACY.md#the-token-diet) írja le.

## Tömörítés küszöbnél

### A probléma

Minden kérés a prompt-cache-ből olvassa az egész beszélgetést. Tokenenként ez olcsó, de minden kérés újra megfizeti, így egy hosszú beszélgetés minden körrel többe kerül. A tömörítés egy összefoglalóra cseréli a beszélgetést, és minden utána jövő kérés kevesebbet visz. A Claude Code magától csak az ablak határa közelében tömörít (az átirataink szerint 93–97%-nál), vagy körülbelül egy óra tétlenség után. Egy 1M-es ablakon egy beszélgetés jóval előtte több százezer tokent vihet.

A tömörítésnek is ára van: egy összefoglaló hívás, egy új padló, amely a cache-be íródik, várakozás (medián 83 másodperc), és részletek, amelyek elvesznek, így Claude újraolvashat fájlokat. A kérdés az volt, megéri-e korábban tömöríteni, és ha igen, honnan.

### Amit először mértünk

A Claude Code helyi átiratai minden kérés használati adatait rögzítik, és minden tömörítést az előtte és utána mért tokenekkel. Így a szabály ingyen visszajátszható volt, mielőtt bármi elkészült volna:

- **A visszajátszás:** minden fő beszélgetés, kérésről kérésre, a szabályt minden kör végén ellenőrizve. A Claude Code saját tömörítései a helyükön maradnak, valódi visszaállításként.
- **Egy beillesztett tömörítés ára:** a kontextus olvasása a cache olvasási árán, egy a valódi tömörítések mediánjával (25k token) egyező méretű összefoglaló a kimeneti áron, és az új padló beírása a cache-be.
- **A padló**, amit egy kérés közvetlenül egy tömörítés után visz (többnyire az eszközök és az utasítások): a valódi tömörítések után látott padlók mediánja, de legalább a munkamenet legkisebb kérése plusz az összefoglaló. Ez az óvatos választás; ha csak az utóbbit számoltuk, az eredmény kevesebb mint egy százalékponttal változott.
- **A megtakarítás:** minden későbbi kérés megspórolja azokat a tokeneket, amelyeket a tömörítés kivett, azon az áron, amelyet valójában fizetett értük (cache-olvasás, cache-írás vagy bemenet), és ugyanígy az advisor hívásai is, a saját bemenetük erejéig.

**Az általunk mért repó** (60 nap: 29 fő beszélgetés, 6 362 kérés, $961 API-árakon, az advisorral együtt; 26 valódi tömörítés):

| Küszöb | Új tömörítések | Áruk | Megtakarítás (kérések + advisor) | **Nettó** | A költség aránya | Hozzáadott várakozás |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 perc |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 perc |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 perc |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 perc** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 perc |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 perc |

**Ugyanazon a gépen minden projekt** (131 fő beszélgetés, ebből 80 1M-es ablakon, 78 778 kérés, $11 811 API-árakon; 252 valódi tömörítés, ebből 231 a Claude Code sajátja), 200k tokenes védőfeltétellel:

| Küszöb | Új tömörítések | **Nettó** | A költség aránya | Hozzáadott várakozás |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 perc |
| 40% | 347 | $2 481 | 21.0% | 463 perc |
| **50%** | **232** | **$2 062** | **17.5%** | **309 perc** |
| 60% | 176 | $1 762 | 14.9% | 235 perc |
| 75% | 129 | $1 024 | 8.7% | 172 perc |

A döntési számot a visszajátszás előtt rögzítettük: a funkció csak akkor készül el, ha egy 30% és 60% közötti küszöb a fő beszélgetések költségének több mint 10%-át megspórolja. Mindegyik megspórolta. 40% alatt a megtakarítás alig nő, a tömörítések és a várakozás viszont igen; az alapérték 50% marad.

**Amit a visszajátszás nem lát:** a tömörítés után újraolvasott fájlokat, az elveszett részleteket és a válaszok minőségét. A dolgozó subagentekre való várakozást sem, amely csak csökkenti a tömörítések számát. A számok tehát felső határt adnak a pénzre, a minőségről pedig semmit nem mondanak. Ezért a panel először alapból jelzéssel jelent meg (0.2.0); a 0.2.1 óta alapból magától tömörít, és egy kapcsoló visszahozza a jelzést.

### A szabály

- **A küszöb:** a kontextusablak egy aránya, alapból 50%, 20%-tól 90%-ig, 5-ösével, vagy ki.
- **A védőfeltétel:** a kontextusnak 200k tokennel az utolsó padló fölé is kell nőnie. A padló a visszajátszásban 67–139k token volt, egy 1M-es ablak 7–14%-a, de egy 200k-s ablak 35–70%-a, így a védőfeltétel nélkül egy alacsony küszöb egy 200k-s ablakot minden kör után tömörítene. Vele egy 200k-s ablak szinte sosem teljesíti a feltételt, és ott elég a Claude Code saját tömörítése. Egy 1M-es ablakon 30% fölött a védőfeltétel ritkán számít.
- **Sosem 90% fölött:** ott a Claude Code saját tömörítése jön előbb.
- **Csak a kör végén, mérés után:** nem, amíg egy subagent vagy workflow-futás dolgozik (az eredménye egy már összefoglalt beszélgetésbe érkezne), nem, amíg egy tömörítés vár vagy fut, és nem az előző utáni 10 percen belül.
- **Alapból magától (a 0.2.1 óta):** a mod maga futtatja a `/compact` parancsot, hang és buborék nélkül. Kikapcsolt automatikával jelzés: a fejléc `▾` jele lüktet, a kontextus oldala megmondja, mennyit spórol kérésenként egy most indított tömörítés (a padló fölötti tokenek a cache olvasási árán), és ciklusonként egyszer hang és buborék jön.
- **Két profil:** a globális beállítások, vagy a munkamenet sajátjai, amelyek a 0.2.1 óta alapból érvényesek. Egy munkamenet az indulásakor mindkettőről másolatot őriz, így egy másik munkamenetben tett változtatás csak az új munkamenetekhez jut el, és egy `/resume` azzal folytatja, ami a munkamenetnek volt.

### Amit az élő próba mutatott

Egy élő próba egy 1M-es ablakon összesen körülbelül $4.70-be került, nagyrészt a kontextus feltöltése miatt:

- **Egy friss munkamenet** 77.8k tokennel (8%) indult, így a padlója 77.8k volt, és körülbelül 28% (padló + 200k) alatt nem jöhetett jelzés, akármi volt a küszöb.
- **A kontextus feltöltése** három nagy forrásfájl elolvasásával 452k tokenre vitte, $3.42-ért. Körülbelül 220k tokenre és $2–2.50-re számítottunk: a fájlolvasó minden sort megszámoz, a fordítási fájlok szövege pedig tokenben sűrű, így 374k lett belőle.
- **A jelzés** a következő kör végén jött, 45%-nál, 40%-os küszöbbel: egy buborék, hogy a tömörítés kérésenként körülbelül $0.07-et spórol (374k token a padló fölött, milliónként $0.20-os áron), a hang, a lüktető `▾` és a sárga sor az oldalon. Az utána következő kör sem a buborékot, sem a hangot nem ismételte meg.
- **Az automatikus tömörítés**, miután bekapcsoltuk a kapcsolót, a következő kör végén lefutott: 452 567 tokenről 17 005-re, 48 másodperc alatt, körülbelül $0.41-ért. A következő kérés megmérte az új padlót: 78.1k.

Négy dolgot tanított, mindegyiket a kiadás előtt javítottuk:

- **A mod csak a kör végén dönt**, ahol friss mérés érkezik, és Claude tétlen. Az automatikus mód bekapcsolása a következő válasz végéig semmit nem csinált, ami hibának tűnt. Az oldal `Következő` sora most azt is megmondja, mi jön, ha a kontextus már túl van a ponton (`a kör végén: tömörítés`, `a kör végén: jelzés`, vagy `elérve`, ha a jelzés megvolt), nem csak azt, hol van a pont.
- **Egy tömörítés és a következő kérés között** még nincs padló. Az oldal ilyenkor `még nem volt` feliratot mutatott, ami hibának hatott; most ezt írja: `a következő kérés méri`.
- **A kontextus `~` jele** (becslés, amíg egy kérés meg nem méri) elveszett, amikor a kontextus sora átkerült az oldalra, így az oldal a becslést mérésként mutatta; most visszakerült.
- **A jelzés hangja** a globális beállítást követte az érvényben lévő profil helyett, így egy munkamenet saját profilja nem tudta elnémítani; most a profilt követi, ahogy a buborék is.

### Amit nem tesz

Nem olvas fájlt, és nem indít hálózati hívást. Az automatikus kapcsoló nélkül semmit nem futtat: a tömörítést neked kell megerősítened. Vele a `/compact` parancsot futtatja, mintha begépelted volna, csak a kör végén, és sosem, amíg egy agent dolgozik.

## Delegálási tippek: modell és effort a részfeladatokhoz

> **Kutatás, lezárva.** Semmi nem készült el. Az alábbi terv három lépése futott le: a hordozóteszt ([Amit a hordozóteszt mutatott](#amit-a-hordozóteszt-mutatott)), a modell- és effortlétra ([Amit a létra mutatott](#amit-a-létra-mutatott)) és a valósághű feladatokon végzett A/B teszt ([Amit az A/B teszt mutatott](#amit-az-ab-teszt-mutatott)). Az A/B teszt nem talált megtakarítást, így az utolsó lépés nem fut le.

### Az ötlet

Ha egy kérés felosztható, a modell részeit subagenteknek adhatná át, és minden részhez a hozzá illő modellt és effort-szintet adhatná. Egy fájlokban vagy adatbázisban végzett kereséshez nincs szükség a legerősebb modellre a legmagasabb effortján.

A tipp háromféleképpen juthatna el a modellhez (lásd lent):
- a kéréssel, rövid megjegyzésként, amelyet a mod hozzáfűz;
- a projekt utasításaiban;
- vagy a mod maga alkalmazza, az agent fajtája szerint.

Ez egy „mindent párhuzamosan” mód takarékos ellentéte:
- csak akkor érvényes, ha a felosztásnak van értelme;
- kevés agentet használ;
- minden agent a legolcsóbb beállítást kapja, amellyel még jól elvégzi a részét.

### Hová megy a pénz

A számok ennek a repónak a helyi Claude Code-naplóiból származnak, API-árakon, bármilyen változtatás előttről:
- **A költség körülbelül 80%-a a fő beszélgetésé volt,** körülbelül 20%-a a subagenteké.
- **Az összes költség több mint fele a kontextus újraolvasása volt a prompt-cache-ből.** A cache írása körülbelül a negyede volt. Az összes kimenet, a gondolkodást is beleértve, körülbelül az ötöde.
- **A subagentek gondolkodása a költség körülbelül 4%-a volt.**
- **A modell sosem választott magától modellt vagy effortot egy subagentnek.** Minden subagent a fő modellt és a munkamenet effortját örökölte.

Mit jelent ez a lehetséges nyereségekre nézve:
- **A subagentek effortjának csökkentése önmagában alacsony plafonú.** Csak akkor magasabb, ha a köröket és az olvasást is csökkenti, és ezt még nem tudjuk.
- **Egy olcsóbb modell a kereső- és kutató-subagenteknek magasabb plafonú.** Egy kis modell tokenjei egy nagyénak a töredékébe kerülnek.
- **A fő kontextust kicsiben tartó delegálás a legnagyobb tételt célozza,** de ez feltevés, nem eredmény. A delegálás is kerül valamibe: minden subagent hidegen indul, a rendszerprompttal és a projekt utasításaival.

### A tipp három hordozója

1. **Egy sor a projekt utasításfájljában.**
   - A Claude Code eszközutasításai csak akkor engedik a modellnek, hogy beállítsa egy subagent effortját, ha a felhasználó, a projekt utasításai vagy egy skill kéri, így ez elfogadott forrás.
   - Más eszközök, amelyek az `AGENTS.md`-t olvassák, szintén látják.
2. **Egy rövid megjegyzés, amelyet a mod egy ember által begépelt prompthoz fűz.** Sosem fűzi a motor saját üzeneteihez, és a beszélgetésben marad, így a saját költsége is mérve van.
3. **Irányítás maga a mod által, agenttípus szerint, prompt nélkül:** például a keresőagentek egy kisebb modellen. Nem függ a modell ítéletétől.

Workflow csak akkor indul, ha a felhasználó a saját szavaival kéri. Egy tipp legfeljebb arra bírhatja a modellt, hogy felajánljon egyet.

### Amit mérni fogunk

**Hipotézisek:**
- A keresési feladatokra egy kisebb modell vagy alacsonyabb effort ugyanolyan helyesen válaszol, jóval alacsonyabb teljes költséggel.
- A három hordozó abban különbözik, milyen gyakran állít be a modell modellt vagy effortot ott, ahol kellene, és hagyja békén ott, ahol nem kellene.
- A tippel a modell a felosztásra alkalmas feladatokat delegálja, a többit nem, a teljes költség emelése nélkül.
- A delegálás lassabban növeli a fő kontextust.
- A minőség nem romlik.

**Lépések:**
1. **Hordozóteszt** (kész, lásd lent): beállít-e a modell modellt vagy effortot az egyes hordozókkal? Ehhez a lépéshez nem kell értékelés.
   - Összeveti a minden promptra adott tippet a munkamenetenként egyszeri tippel is.
   - Megnézi, elég-e egy előre, a panelen megadott engedély egy workflow indításához.
2. **A tömörítés hatása** (az 1. lépés után elvetve): követi-e még a modell a tippet a beszélgetés tömörítése után? Ha nem, a mod tömörítés után megismételhetné a tippet.
3. **Modell- és effortlétra** (kész, lásd lent):
   - több modell és effort-szint egy alapvonalhoz mérve keresési feladatokon;
   - a fő beszélgetés effortja egyszerű feladatokon.
4. **A/B teszt valósághű feladatokon** (kész, lásd lent): felosztásra alkalmas és nem alkalmas feladatokkal, tippel és tipp nélkül.
5. **Valódi munka** bekapcsolt beállítással (a 4. lépés után elvetve: nincs beállítás).

**Szabályok minden lépésre:**
- A feladatonkénti teljes költség számít (a körökkel és az olvasással együtt), nem csak a gondolkodási tokenek.
- A helyességet vakon értékeljük, és minden eset kétszer fut.
- Minden lépésnek van leállítási szabálya, és a költségkeretét a futás előtt jóváhagyjuk.
- A tesztek egy homokozóbeli másolatban futnak, távoli tároló és MCP-szerverek nélkül.

Semmi nem kerül kiadásra, hacsak a mérések nem mutatnak nyereséget minőségromlás nélkül. Ha kiadásra kerül, akkor beállításként, alapból kikapcsolva. Modellenkénti költségnézet nem része.

### Amit a hordozóteszt mutatott

**Hogyan futott.**
- Ennek a repónak egy távoli tároló és MCP-szerverek nélküli másolatában, a Claude Code parancssorán keresztül (`claude -p`), a legnagyobb modellen, high effort beállítással, csak olvasó eszközökkel.
- A tipp egy rövid bekezdés volt: a több fájlon átívelő, független kereséseket oszd szét subagentek között; az egyszerű keresés és olvasás a kis modellen, low efforttal; a kód megítélése vagy módosítása a középső modellen, medium efforttal; a nagy modell a nehéz gondolkodáshoz; a fel nem osztható feladatot végezd el magad.
- Négy összeállítás:
  - tipp nélkül;
  - a tipp egy sorként a projekt utasításfájljában;
  - a tipp minden, ember által begépelt prompthoz fűzve;
  - a tipp munkamenetenként egyszer fűzve.
- Kétféle feladat:
  - kicsik hatpromptos munkamenetekben: három keresés több fájlon át, három egyfájlos kérdés;
  - három nagy feladat, amely fájlonként jól felosztható, mindegyik a saját munkamenetében, tippel és tipp nélkül, kétszer. Ezek voltak: a forrásmappa minden exportált függvényének felsorolása, annak feltérképezése, mit fednek le az egyes tesztfájlok, és 21 fordítási fájl ellenőrzése hiányzó kulcsokra.
- Egy workflow indítására előre adott engedélyt a fordítási feladaton próbáltunk ki.
- **34 hívás, $12.73 API-árakon.**

| Összeállítás | Hívások | Delegáló hívások | Subagentek | Modell és effort beállítva | Költség |
|---|---|---|---|---|---|
| kis feladatok, mind a négy összeállítás | 20 | 0 | 0 | – | $4.00 |
| nagy feladatok, tipp nélkül | 6 | 0 | 0 | – | $3.39 |
| nagy feladatok, tipp minden promptnál | 6 | 2 | 9 | 9-ből 9 | $3.15 |
| fordítási feladat, előre engedélyezett workflow | 2 | 2 | 2 | 2-ből 2 | $2.20 |

**Amit találtunk.**
- **Amikor a modell delegált, mindig követte a tippet.** Mind a 11 subagent a kis modellel és low efforttal indult, ahogy a tipp mondta. A korábbi naplókban 346 subagent-hívásból egy sem állított be modellt vagy effortot.
- **Ritkán delegált.**
  - A kis feladatokon soha. Ez méltányos döntés: néhány keresés megválaszolta őket.
  - A nagy feladatokon 6-ból 2-szer delegált, és nem ugyanazon a feladaton: az első futás a függvénylistát osztotta fel, a második a fordításellenőrzést.
- **A delegálás itt többe került, nem kevesebbe.** A két delegáló hívás 4%-kal és 22%-kal drágább volt, mint ugyanaz a feladat tipp nélkül (két futás átlaga), és lassabb.
  - Az egyik beépített keresőagent már eleve a kis modellen fut, így a beállítása semmit nem változtatott.
  - Minden subagent hidegen indul, és ez többe került, mint amennyit a kisebb fő kontextus spórolt.
- **A tipp költségre gyakorolt hatása a zajon belül maradt.**
  - A nagy feladatok első futása 27%-kal olcsóbb volt a tippel, az ismétlés 17%-kal drágább; a kettő együtt 7%-kal olcsóbb.
  - Ugyanaz az összeállítás két futás között 25–40%-kal szórt.
- **Az előre engedélyezett workflow sosem indult el.** A modell helyette egyetlen subagentet indított. Így az alapértelmezés ajánlat marad: a modell javasolhat workflow-t, és az ember indítja el.
- **A válaszok egyeztek** minden párban. Ebben a lépésben a helyességet nem értékeltük.

**Mit jelent.**
- Egy tipp valóban eljuttat egy modellt és egy effortot a subagentekhez, amit korábban semmi nem tett.
- Az egy promptba beleférő feladatokon nem csökkentette a költséget. Egy kisebb fő kontextus csak egy hosszú munkamenetben térülhet meg.
- Ez a kérdés a valósághű feladatokon végzett A/B tesztre vár (4. lépés). A tömörítési lépést (2. lépés) elvetettük: ilyen ritka delegálás mellett egy halványuló tippet nem lehetett volna mérni.

**Hibák.**
- **A költségszámítás.** A tesztfuttatónk először minden folytatott hívás költségét úgy számolta, ahogy jelentették. Ez a szám a munkamenet futó összege, így a költségkeret $4-nál elfogyottnak látszott, és a futtató korán leállt. Az egyik összeállítás a hat kis promptjából csak kettőt futtatott. Javítva: minden hívás most a különbséget számolja.
- **Egy korai következtetés.** Az első futás 27%-át trendnek olvastuk; az ismétlés megmutatta, hogy zaj volt.

### Amit a létra mutatott

**Hogyan futott.**
- Ugyanabban a homokozóbeli másolatban, minden kérdés egy friss headless munkamenetben, csak olvasó eszközökkel, egy adott modellen és efforttal (`--model`, `--effort`). A modellek: Claude Haiku 5.5 (kicsi), Sonnet 5.5 (középső) és Opus 5.5 (nagy).
- 20 keresési kérdés erről a repóról (hol van egy függvény, mi egy érték, mit tartalmaz egy lista), mindegyik a kódon ellenőrzött megoldókulccsal.
- 10 egyszerű feladat a fő beszélgetésnek (egy függvény értéke egy bemenetre, egy fájl összefoglalása, egy kis reguláris kifejezés vagy függvény).
- Minden kérdés kétszer minden beállításon; a válaszokat vakon értékeltük, egy kérdés összes válaszát együtt összekeverve.
- **360 futás és 32 értékelés, körülbelül $12.40.**

| Keresési kérdések | Pontszám | Költség futásonként | Idő |
|---|---|---|---|
| Kis modell, low effort | 0.90 | $0.002 | 6 mp |
| **Kis modell, medium effort** | **0.95** | **$0.002** | 6 mp |
| Középső modell, low effort | 0.95 | $0.024 | 6 mp |
| Középső modell, medium effort | 0.95 | $0.015 | 6 mp |
| Nagy modell, low effort | 1.00 | $0.051 | 8 mp |
| Nagy modell, medium effort | 1.00 | $0.043 | 10 mp |
| Nagy modell, xhigh effort (az alapvonal) | 1.00 | $0.053 | 12 mp |

A fő beszélgetés egyszerű feladatain a nagy modell low, medium és high efforttal 1.00-t ért el, xhigh efforttal 0.95-öt, ahol egy valódi hibát vétett. A medium volt a legolcsóbb, 27%-kal az xhigh alatt.

**Amit találtunk.**
- **A mércénk a legolcsóbb beállítás, amely 0.05-ön belül marad az alapvonaltól.** Keresésnél ez a kis modell medium efforttal: 97%-kal olcsóbb és kétszer olyan gyors.
- **Amikor a kis modell tévedett, magabiztosan tévedett.** Egy közvetett kérdésre (hol futtat a panel egy parancsot úgy, mintha begépelték volna) kétszer azt válaszolta, hogy sosem teszi. A középső modell tévedései hiányok voltak, nem hibák: egy hiányzó függvény, egy rossz darabszám. Ahol egy magabiztos tévedés sokba kerül, a középső modell a biztonságosabb választás, amely így is 55–73%-kal olcsóbb.
- **Az effort semmit nem számított a nagy modellnél keresésben.** A low és a medium ugyanolyan pontos volt, mint az xhigh, kevesebb körrel és kevesebb idővel. A köztük lévő költségkülönbségek (4–18%) a zajon belül vannak: amelyik beállítás először fut, az fizeti a prompt-cache megírását.
- **A fő beszélgetés egyszerű feladatain az xhigh effort nem segített.**

**Mit jelent.** Egy olcsóbb modell a kereső-subagenteknek, és egy alacsonyabb effort, megtartotta a minőséget ezeken a kérdéseken. Ez szól a következő lépés, a valósághű feladatokon végzett A/B teszt mellett. Ha az is beigazolódik, a mod irányítási beállítása ezekből a beállításokból indulna. Alapból ki lenne kapcsolva, mint itt minden. Az A/B teszt nem talált megtakarítást: a modell szinte soha nem delegált ([Amit az A/B teszt mutatott](#amit-az-ab-teszt-mutatott)).

**Hibák.**
- **Két megoldókulcs túl szigorú volt.** Az alaposabb válaszokat büntették: az egyik megnevezett egy második függvényt is, amely joggal vesz részt a döntésben, a másik felsorolt egy, a kódban megtartott alapértéket is. Az első értékelésben ez az alapvonalat 0.93-ra tette, a középső modell alá. Mindkét kulcsot újra ellenőriztük a kódon, kijavítottuk őket (a régieket megtartottuk), és ezt a két kérdést körülbelül $0.20-ért újraértékeltük. Egy kulcs ne zárjon ki egy másik helyes választ; a „hibás, ha” csak valódi hibát nevezzen meg.

**Korlátok.** Egy kis repó, rövid kérdések, beállításonként két futás. Egy subagent indításának költsége nincs benne ezekben a számokban; azt a hordozóteszt mérte.

### Amit az A/B teszt mutatott

**Hogyan futott.**
- Minden munkamenet ennek a repónak egy friss másolatában, a tudásbázisával együtt, távoli tároló és MCP-szerverek nélkül, a `claude -p` parancson keresztül, a nagy modellen xhigh efforttal: azon a beállításon, amelyet ez a munka olcsóbbá akar tenni. Az eszközök: olvasás, írás, a shell a tesztekhez, és subagentek; workflow-k nélkül.
- Három ág:
  - **se tipp, se irányítás** (az alapvonal);
  - **a tipp minden, ember által begépelt promptnál,** a létra beállításaival: keresés és olvasás a kis modellen, medium efforttal; a kód megítélése vagy olvasása, ahol egy magabiztos tévedés sokba kerül, a középső modellen, medium efforttal; a fel nem osztható feladat a fő beszélgetésben;
  - **irányítás a mod által, tipp nélkül:** ha a modell magától indít egy subagentet, egy tesztmod a típusa szerint állítja be a modelljét és az effortját (keresőagentek: a kis modell, általános célú agentek: a középső modell, mindkettő medium efforttal); a többi agent örököl.
- 10 feladat, mindegyik egy két vagy három promptból álló munkamenet, ennek a repónak a valódi kérései mintájára:
  - 5 jól felosztható, a kódon átívelő áttekintés: hol futtat a mod parancsot vagy folyamatot, és mi történik, ha valamelyik meghiúsul; a 24 nyelv szabályai; mit írnak a tudásbázis eszközei; mit fednek le a tesztek; a színek és a mozgás. A válaszaikat vakon értékeltük, megoldókulcsokhoz mérve.
  - 5, amely egyetlen dolgot változtat: a README egy szakaszának áthelyezése, egy angol felirat módosítása, a ticker intervallumáé, egy teszt hozzáadása, egy magyar felirat módosítása. Minden munkamenet után egy szkript ellenőrizte a változtatást, a típusellenőrzést és minden tesztet.
- Minden feladat kétszer minden ágban: **60 munkamenet.** Az ágak felváltva futottak, így a prompt-cache egyiknek sem kedvezett. Egy kérdés mind a hat válaszát együtt értékeltük, összekeverve és betűvel jelölve: 17 kérdésnek volt kulcsa.
- **$44.88 a munkamenetekre és körülbelül $2.67 az értékelésre, összesen körülbelül $47.60,** egy $80-os kemény felső korlát alatt.

| Ág | Költség | Munkamenetenként | Az alapvonalhoz képest | Olcsóbb feladatok | Pontszám | Subagentek | Fő kontextus a csúcson |
|---|---|---|---|---|---|---|---|
| Se tipp, se irányítás | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Tipp minden promptnál | $15.14 | $0.76 | 4%-kal drágább | 10-ből 5 | 0.97 | 1 | 59k |
| Irányítás a mod által | $15.20 | $0.76 | 5%-kal drágább | 10-ből 4 | 0.97 | 0 | 59k |

A pontszám a vak értékeléseket és a gépi ellenőrzéseket együtt számolja; az 1.00 azt jelenti, hogy minden helyes.

**Amit találtunk.**
- **A modell 60 munkamenetből egyszer delegált.** A tippel, a színekről és a mozgásról szóló áttekintés harmadik promptjánál egy subagentet indított a középső modellen, medium efforttal, ahogy a tipp mondta, $0.18-ért. Tipp nélkül sosem delegált, így az irányításnak nem volt mit irányítania.
- **Egyik ág sem volt olcsóbb.** Mindkettő 4–5%-kal többe került az alapvonalnál, és mindkettő a 10 feladatból csak 4-ben vagy 5-ben volt olcsóbb. Feladatonként a különbség a 23%-kal olcsóbbtól a 33%-kal drágábbig terjedt, mindkét irányban, mindkét ágban. Ez az a szórás két futás között, amelyet a hordozóteszt is látott (25–40%), nem az ág hatása.
- **A minőség megmaradt.** Minden gépi ellenőrzés átment mind a 60 munkamenetben. A vak értékelések egy-két hiányos válasszal tértek el az ágak között, ami az értékelő saját következetlenségén belül van (lásd Hibák).
- **A fő kontextus kicsi maradt,** csúcson 58–59k token minden ágban. Hogy a delegálás kisebben tartja-e egy hosszú munkamenet kontextusát, nem lehetett látni: nem volt sem nagy kontextus, sem delegálás.

**Mit jelent.**
- A leállítási szabályunk szerint (összesen legalább 10%-kal olcsóbb, és a 10 feladatból legalább 6-ban, a pontszám legfeljebb 0.05-tel alacsonyabb, egyetlen gépi ellenőrzés sem bukik el) sem a tipp, sem az irányítás nem nyer. **Semmi nem készül el,** és az 5. lépés, a valódi munka bekapcsolt beállítással, nem fut le: nincs beállítás, amelyet be lehetne kapcsolni.
- Ezen a fajta munkán a nagy modell úgy döntött, hogy a saját kontextusában végzi el a munkát, és a válaszok azt mutatják, hogy jól döntött. A delegáláson keresztüli megtakarításhoz delegálás kell, és egy rövid tipp ezt nem hozta el.
- A létra eredménye érvényes marad annak, aki szándékosan delegál: a kis modellen, medium efforttal futó kereső-subagentek majdnem ugyanolyan jól válaszoltak, a költség töredékéért.

**Hibák.**
- **Az értékelő formátuma.** A 17 értékelő hívásból négy nem adott használható értékelést: az értékelő a kért szerkezet helyett sima szöveggel válaszolt, és a válaszokat „Answer A” formában jelölte „A” helyett. A futtatónk egyiket sem olvasta be, így az első jelentés 13 kérdésen alapult. A futtató most mindkettőt elfogadja, és a négyet újraértékeltük; az elvesztegetett hívások körülbelül $1-ba kerültek.
- **Az értékelő következetessége.** Ugyanarra a kérdésre adott két válasz, az egyik az alapvonalból, a másik a tippel, ugyanazt a csúszást vétette: azt mondták, hogy semmi nem írja a `.gitignore`-t, holott a felállítás egy sort ír bele. A végső értékelés az egyiket hiányosnak jelölte, a másikat elfogadta; egy korábbi, általunk elvetett kísérlet az egyiküket megbuktatta. Az ágak közötti egy-két válasznyi különbség ezen a zajon belül van.
- **A fő beszélgetés és a subagentek közötti megoszlás.** Egy próbafutás megmutatta, hogy egy előtérben dolgozó subagent nem mindig írja be a saját üzeneteit a munkamenet naplójába, így a napló önmagában alulbecsülheti a subagenteket. Az összeg helyes volt. A futtató most azt a modellenkénti költséget is megőrzi, amelyet a Claude Code a végén jelent.

**Korlátok.** Egy repó, tíz feladat, mindegyik kétszer, egy modell egy effort-szinten. A két vagy három promptos munkamenetek nem hosszúak; egy hosszú munkamenet vagy nagyobb feladatok gyakrabban delegálhatnak (a hordozótesztben a nagy feladatok 6-ból 2-szer delegáltak). A tipp minden prompttal ment; munkamenetenként egyszeri tippet nem próbáltunk ki, mivel már ez is alig hozott delegálást.

