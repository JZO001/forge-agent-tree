# Kiadási jegyzetek

## 0.2.1 (2026-12-01)

A kontextus oldalának alapértékei, két változás a Tokendiétában, és a tudásbázis nagy témafájljai.

- **Az optimalizáló szétbontja a nagy témafájlokat:** a `► terv` most minden méretkorlátja fölötti témafájlt is sorra vesz, és szakaszok szerint, szó szerint azonos szintű fájlokra bontja; a mag térképe minden új fájlt a szülője sorában nevez meg. Az a fájl, amely nem osztható, az a fájl, amelyet egy bontás a korlát fölött hagyna, és az a bontás, amelyet kihagysz, egészben marad, és nem kerül újra javaslatra, amíg egytizedével nem nő. A `plan` egy fájl elérési útjával újra megtervezi azt (lásd [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hu.md)).
- **Az ellenőrzés egy rendrakás után beáll:** a címsorok és egy szétbontott fájl fejsora már nem számít ismétlésnek, és egy találat, amelyet a rendrakás szándékosan megtart, rögzítésre kerül, és kimarad az ítéletből, amíg a szövege nem változik.
- **A tudásbázis oldala elmondja, mit tesz:** az optimalizáló sorai megnevezik a témafájlok bontását, és hogy a teljes menet csak átfogalmaz; a `► terv` lüktet, ha egy témafájl a korlátja fölött van; egy ellentmondás a legutóbbi ellenőrzés alatt a te döntésedként áll, és ahol ez a szabályzat tanulási sora, az oldal megnevezi a `Tanulás` sort, amely eldönti. Amíg Claude köre fut, az oldalon semmi nem lüktet.
- **Egy tanulási szabály nélküli mag már nem zárja le az oldalt:** a vezetett indulás véget ér, amint van egy mag szabályzattal. Egy kék sor jelzi, hogy Claude ekkor csak kérésre tanul. Egy olyan `write` után, amely semmit nem írt, a `► beír` csak egyszer jön vissza.

- **Alapból magától tömörít:** a küszöbnél a mod most a kör végén maga futtatja a `/compact` parancsot (a kontextus oldalán az `Automatika` be van kapcsolva). Kapcsold ki, ha helyette jelzést szeretnél. Egy tömörítés egy összefoglaló hívásba kerül, és részletek vesznek el.
- **Alapból ennek a munkamenetnek a beállításai érvényesek:** egy új munkamenet úgy indul, hogy a kontextus oldalán a `Helyi munkamenet` van kiválasztva, így az ott tett változtatás abban a munkamenetben marad. Ha a beállításokat az új munkamenetekre is meg akarod változtatni, előbb válaszd a `Globális` lehetőséget, vagy állítsd be őket a `/config`-ban.
- **A kontextus oldalának súgója** ezt el is mondja.
- **A Tokendiéta a projekt mappájánál marad:** ha egy beállítás akkor változott, amikor Claude a projekt egyik almappájában dolgozott, a mod azt az almappát vette a projektnek. A `Tokendiéta` oldal ekkor egy munkamenetet sem mért, és nem mutatott kihagyott eszközt, a kihagyott eszközök pedig visszakerültek a munkamenetbe, amíg újra nem indult. A mod most annál a mappánál marad, ahol a munkamenet indult.
- **A Tokendiéta, egyszerre:** a `Tokendiéta` oldalon egy csoport neve mellett a `► mindet kihagy` kihagyja a csoport összes javaslatát, a `Kihagyva` mellett pedig a `↺ mindet visszaad` mindet visszahozza.
- **Videók:** négy rövid, angol narrációjú videó mutatja be az agentek fáját, a tudásbázist, a kontextus oldalt és a Tokendiétát. A README és a három útmutató linkeli őket.

## 0.2.0 (2026-11-30)

A tudásbázis skillek, az optimalizálás oldal, a Tokendiéta és a tömörítés a panelről.

- **Tudásbázis skillek:** a `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` és `/forge-kb-optimize` felállítja, ellenőrzi, bővíti és felosztja azokat az utasításfájlokat, amelyeket a Claude Code minden munkamenetbe betölt (lásd [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hu.md)).
- **Az optimalizálás oldal** (`t`): egy sor minden technikához, a tudásbázishoz, a kontextushoz és a Tokendiétához, mindegyik a saját oldalát nyitja.
- **A tudásbázis oldala:** mit tölt be minden munkamenet, az utolsó ellenőrzés ítélete, egy gomb minden skillhez, vezetett indulás egy új tudásbázishoz, minden projekt saját méretkorlátai, és beállítások az önálló ellenőrzéshez vagy tanuláshoz (alapból kikapcsolva, mert tokenbe kerülnek).
- **A Tokendiéta:** megméri, mit visz minden kérés anélkül, hogy a projekt használná, és gombnyomásra kihagyja a nem használt eszközöket és MCP-szervereket (`► kihagy`, `↺ visszaad`). Az az agent, amely újra és újra ugyanabba a hibába fut, sárga `↻` jelet kap a számmal (lásd [TOKEN_DIET.md](TOKEN_DIET.hu.md)).
- **Szabályok bizonyítékai:** a tanulás minden felvett szabályhoz ír egy kis detektort, az ellenőrzés pedig jelzi azokat a szabályokat, amelyeknek a friss munkamenetek ellentmondanak.
- **Tömörítés a panelről:** a kontextus aránya előtti `▾` megerősítést nyit, `► tömörítés most`.
- **Tömörítés küszöbnél:** a kontextus oldala megmutatja, mikor éri meg tömöríteni. Alapból a panel jelez (lüktet a `▾`, egyszer hang és buborék); bekapcsolt kapcsolóval a mod a kör végén magától tömörít. A beállítások lehetnek globálisak vagy az adott munkamenet sajátjai.
- **Minden oldalnak saját súgója van,** és minden súgó és oldal, amely magasabb a panelnél, a `j` és `k` billentyűvel lapoz.
- **Az oldalak színei:** ami megnyomható, ciánkék a jelével; az eredmény annak a színét kapja, amit jelent.
- **A sávok futófénye** a sáv saját színének nagyon világos árnyalata, jobban látszik.
- **A tömörítést `session.compact` hook nélkül is észreveszi,** így egy másik plugin hookja ezen az eseményen már nem hoz értesítést minden tömörítéskor.
- **Az útmutatók** átkerültek a `docs/` mappába, és a panel mind a 24 nyelvére le vannak fordítva, a README is, tetején a nyelvek sorával; egy oldal súgója a panel nyelvén linkeli az útmutatóját.

## 0.1.1 (2026-11-23)

Javítások az első kiadás élő tesztje nyomán, és egy új nyelv.

- **A témaváltás azonnal eléri a HUD-ot.** A megjelenést (téma, csökkentett mozgás) másodpercenként olvassa, így a `/theme` egy másodpercen belül átszínezi a Forge HUD-ot, nem pedig akár 10 alatt.
- **A prompt fölötti sor** (zárt panel mellett) a token-weather sorának mintájára íródott újra: az időjárás szava, a kontextus aránya, a sparkline és az előző kör változása, a token-weather csíkjai helyén a kontextus sávjával. Amikor a token-weather saját sora is a képernyőn van, a miénk félreáll; az agentek része csak akkor látszik, amikor valami dolgozik vagy vár.
- **Billentyűs lapozáskor a fókuszgyűrű a lapozógombokon marad.** A `▼` ismételt megnyomása tovább lapoz, a `+ n további` a `▼`-re visz, és a gyűrű már nem ugrik egy sor `✎` jelére vagy a gombsorra.
- **Új beállítás, a Szünet** (az értesítések oldala és a `/config`): két azonos fajtájú értesítés közötti idő, `0`, `5`, `10` (alapérték), `20`, `30` vagy `60` mp. Eddig fix 30 mp volt, ami egy második „Kör vége” értesítést túl sokáig visszatartott. A gazdaprogram visszatartása a szünethez igazodik.
- **A fő kör vége csak akkor értesít és szól, ha te indítottad a kört.** Az Esc megnyomása, vagy egy háttérfeladat vagy egy ütemezett prompt ébresztése csendben zárja a kört.
- **A `/clear` vagy `/resume` alatt is futó munka már nem vész el.** A futó workflow-futások (egészben, a befejezett agentjeikkel) és a futó agentek átkerülnek az új fába.
- **Az engedélyedre váró agent most várakozóként látszik.** A motor listája az ilyen agentet a párbeszédablak egész ideje alatt futónak jelenti, így a sorában a pörgő jel maradt. Most a sor körülbelül egy másodperccel a párbeszédablak megnyílása után a sárga, villogó `‖` jelet mutatja, a naplóbejegyzéssel, a szonárral és az „Agent vár” értesítéssel, és a válaszod után visszatér a munkához. Auto módban az osztályozó döntései nem mutatnak várakozást.
- **Horvát** (`hr`): bekerült a nyelvek közé, így összesen 24 van.
- Kiadási jegyzetek (ez a fájl) és a súgó verziósora.

## 0.1.0 (2026-11-20)

Az első kiadás.

- Az **Agent Tree // Forge** oldalpanel: a munkamenet agentjei élő faként, a fejléccel (modell, effort, kontextus, limitek, advisor, csapat), a naplóval és a gombsorral.
- Választópanelek a fő modellhez, az efforthoz és az advisorhoz, az új subagentekhez és egy futó subagenthez; üzenetek egy subagentnek.
- A workflow-futások egy-egy sorban, összecsukva vagy kinyitva; az egész fa oldalanként.
- A Forge HUD megjelenés a mozgásával, és sci-fi hangok.
- Értesítések (a felhasználó saját csatornáján, Windows-értesítésként ott, ahol a Claude Code-nak nincs ilyen), minden eseménynek saját kapcsolóval.
- 23 nyelv, világos és sötét téma, csökkentett mozgás kapcsoló.
- Opcionális napi ellenőrzés újabb verzióra, az Automatikus frissítés beállítással kikapcsolható.
