# Kiadási jegyzetek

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
