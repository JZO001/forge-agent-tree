# Kontextus

> **Új a 0.2.0-ban.** A kontextus oldala a panelen: a beszélgetés kontextusa egy pillantással, tömörítés egy gombnyomásra, és amikor a kontextus akkorára nőtt, hogy megéri tömöríteni, maga a tömörítés, vagy kapcsolóra csak egy jelzés. Azt olvassa, amit a Claude Code a munkamenetről jelent. A 0.2.1 óta az automatikus módja alapból be van kapcsolva: a `/compact` parancsot futtatja, egy összefoglaló hívást, amely tokenbe kerül. Kikapcsolva az oldal semmit nem futtat, ami tokenbe kerül, hacsak meg nem erősítesz egy tömörítést.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Videó: a kontextus oldal, 1 perc 4 másodperc"></a><br>Egy 1:04 hosszú videó, angol narrációval.</p>

A Claude Code minden kérése viszi az egész beszélgetést. A prompt-cache olcsóvá teszi a tokeneket, de a beszélgetés minden kérésnél újra beolvasódik, így egy hosszú beszélgetés minden körrel többe kerül. A tömörítés egy összefoglalóra cseréli a beszélgetést, és minden utána jövő kérés kevesebbet visz. A Claude Code magától csak a kontextusablak határa közelében tömörít, vagy körülbelül egy óra tétlenség után. Egy 1M-es ablakon így hosszú szakasz marad, amelyben minden kérés több százezer tokenért fizet.

A kontextus oldala megmutatja, hol tart a beszélgetés, és szól, amikor egy tömörítés többet spórolna, mint amennyibe kerül. Hogy valódi átiratokon hogyan áraztuk be, a [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hu.md#tömörítés-küszöbnél) írja le.

## Tartalom

- [Mit tesz a tömörítés](#mit-tesz-a-tömörítés)
- [Első lépések](#első-lépések)
- [Hogyan működik](#hogyan-működik)
  - [A küszöb és a padló](#a-küszöb-és-a-padló)
  - [Mikor vár](#mikor-vár)
  - [A jelzés](#a-jelzés)
  - [Automatika](#automatika)
- [A beállítások](#a-beállítások)
  - [Globális vagy helyi munkamenet](#globális-vagy-helyi-munkamenet)
- [Mit nyersz, és mikor](#mit-nyersz-és-mikor)
- [Az oldal a panelen](#az-oldal-a-panelen)
- [Kockázatok](#kockázatok)
- [Amit nem tesz](#amit-nem-tesz)
- [Költség és adatok](#költség-és-adatok)

## Mit tesz a tömörítés

- **Minden kérés az egész beszélgetést olvassa** a prompt-cache-ből. A Claude Opus 5.5-ön a cache-olvasás millió tokenenként $0.20, így egy 450k tokenes beszélgetés kérésenként körülbelül $0.09-be kerül csak azért, hogy beolvasódjon, még mielőtt bármi munka történne.
- **A `/compact` egyszer elküldi a beszélgetést a modellnek, és összefoglalót kér.** A beszélgetés az összefoglalóból folytatódik. Az élő próbánkban 452 567 token 17 005 lett 48 másodperc alatt, körülbelül $0.41-ért.
- **Amit egy kérés közvetlenül utána visz, az a padló:** az eszközök, az utasítások és az összefoglaló. Az átiratainkban 67–139k token volt.
- **A tömörítésnek ára van:** az összefoglaló hívás, az új padló, amely a cache-be íródik, várakozás (az átirataink mediánjában 83 másodperc), és részletek, amelyek elvesznek, így Claude újraolvashat fájlokat.
- **A Claude Code magától is tömörít** az ablak határa közelében (az átirataink szerint 93–97%-nál), és körülbelül egy óra tétlenség után, épp mielőtt a cache lejár.

## Első lépések

Nyomd meg a panelen a `t`-t, aztán a `Kontextus` sort. Nincs mit beállítani: alapból a panel magától tömörít 50%-nál, ennek a munkamenetnek a saját beállításaival.

1. Az oldal első sora, a `Kontextus`, az arányt és a tokeneket mutatja. Nyomd meg, ha most tömörítenél: egy panel megerősítést kér (`► tömörítés most`).
2. A küszöbnél a panel a kör végén futtatja a `/compact` parancsot; a napló feljegyzi.
3. Ha magad szeretnél dönteni, kapcsold ki az `Automatika` beállítást: ehelyett jelzés jön (egy buborék, egy ereszkedő csengés, a fejléc lüktető `▾` jele), te pedig megnyitod az oldalt, és döntesz.

A fejlécben a kontextus aránya előtti `▾` ugyanezt a megerősítést nyitja meg a fáról.

## Hogyan működik

### A küszöb és a padló

Minden fő kör végén a panel kiolvassa a kontextust, amelyet a Claude Code arra a körre mért, és összeveti egy ponttal:

- **A pont** a kettő közül a nagyobb: a küszöb szerinti arány az ablakból (alapból 50%), és az utolsó padló plusz 200k token.
- **Sosem 90% fölött:** ott a Claude Code saját tömörítése jön előbb, ezért a panel ráhagyja.

Három példa, 78k tokenes padlóval:

| Ablak | Küszöb | A pont |
|---|---|---|
| 1M | 50% | 500k token (a küszöb) |
| 1M | 20% | 278k token (a padló + 200k) |
| 200k | bármennyi | nincs: a padló + 200k 90% fölé esik, így elég a Claude Code saját tömörítése |

**A padló** a tömörítés utáni első mért kérés. Amíg a panel nem látott tömörítést, a munkamenet első mérése, legfeljebb 100k token (egy folytatott vagy újratöltött munkamenet először az egész beszélgetést méri). Egy tömörítés és a következő kérés között még nincs padló: az oldal ilyenkor ezt írja: `a következő kérés méri`.

### Mikor vár

A panel csak a kör végén dönt, és csak akkor, ha mindez teljesül:

- a kontextus mért, nem a `~` jelű becslés, amelyet a Claude Code egy válasz előtt ad;
- egy subagent vagy workflow-futás sem dolgozik: az eredménye egy már összefoglalt beszélgetésbe érkezne;
- egy tömörítés sem vár vagy fut;
- az utolsó tömörítés legalább 10 perce volt.

Az `Automatika` bekapcsolása tehát magában semmit nem indít: a következő válasz vége dönt. Ha a kontextus már túl van a ponton, az oldal `Következő` sora megmondja, mi jön: `a kör végén: tömörítés`, `a kör végén: jelzés`, vagy `elérve`, ha a jelzés már megvolt.

### A jelzés

Kikapcsolt `Automatika` mellett ciklusonként egyszer, vagyis a következő tömörítésig egyszer, a panel szól, hogy megéri tömöríteni:

- **egy buborék:** `Kontextus 52%: tömörítéssel most ~$0.08 a megtakarítás kérésenként · ▾ a fejlécben`;
- **egy ereszkedő csengés** (`Tömörítés` a hangok oldalán);
- **a fejléc `▾` jele** a kontextus aránya előtt lüktet, egy tömörítésig;
- **a kontextus oldala** a `Kontextus` sor arányát sárgán, `▲` jellel mutatja, alatta pedig ezt: `▲ érdemes tömöríteni: ~$0.08 megtakarítás kérésenként`; az optimalizálások oldalának `Kontextus` sora és a gombsor `t` billentyűje is `▲` jelet kap.

A megtakarítás a padló fölötti tokenek, a modell cache-olvasási árán számolva. Becslés, amely nem számol azzal, amit a tömörítés elveszít.

### Automatika

Bekapcsolt `Automatika` mellett (ez az alapértelmezés) a panel a ponton, a kör végén maga futtatja a `/compact` parancsot, mintha begépelted volna. Nem jön sem buborék, sem hang; a napló feljegyzi (`tömörítve (automatika · 45%)`). Ha a parancs nem fut le, egy buborék megmondja, miért.

## A beállítások

A kontextus oldalán, az állapota alatt:

| Beállítás | Alapérték | |
|---|---|---|
| `Küszöb` | 50% | Az ablak aránya, ahonnan megéri tömöríteni: 20%-tól 90%-ig, 5-ösével, vagy ki. |
| `Automatika` | be | A ponton a panel a kör végén maga futtatja a `/compact` parancsot a jelzés helyett. Egy összefoglaló hívásba kerül. |
| `Hang` | be | A jelzés csengése, ciklusonként egyszer. A hangok oldala is kapcsolja (`Tömörítés`). |
| `Buborék` | be | A jelzés buboréka, ciklusonként egyszer. |

Kikapcsolt küszöbnél a másik három vár: halványak, és megtartják az értéküket. Bekapcsolt `Automatika` mellett a hang és a buborék vár. A `/config`-ban a beállítások neve `compactAt`, `compactAuto`, `soundCompact` és `compactToast`.

### Globális vagy helyi munkamenet

A fölöttük lévő sor, a `Beállítások  ○ Globális  ● Helyi munkamenet`, választja ki, melyik beállítások érvényesek ebben a munkamenetben:

- **Globális:** a fenti beállítások, minden munkamenetben ugyanazok, ahogy a `/config` tartja őket. Egy itteni változtatás a `/config`-ba kerül.
- **Helyi munkamenet:** a munkamenet sajátjai, a `/config`-tól függetlenül. Alapból ez van érvényben (a 0.2.1 óta), így az itt tett változtatás ebben a munkamenetben marad.
- **Egy munkamenet a kettőt egyformán kezdi**, a globális beállítások akkori állásából, úgy, hogy a sajátjai vannak érvényben, és a saját adatai között megőrzi őket: egy `/resume` ezekkel folytatja. Egy másik munkamenetben tett változtatás csak akkor jut el az új munkamenetekhez, ha a globálisakba került.

## Mit nyersz, és mikor

A saját helyi átirataink visszajátszása még az elkészülte előtt beárazta a szabályt (a módszer és a táblázatok a [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hu.md#tömörítés-küszöbnél) fájlban vannak):

- **50%-nál** az általunk mért repóban a fő beszélgetések költségének 15.2%-át spórolta meg, 60 nap alatt 18 tömörítéssel és 24 perc várakozással többel; ugyanazon a gépen minden projektet együtt nézve 17.5%-ot.
- **40%-nál** körülbelül öt százalékponttal többet spórolt, de nagyjából másfélszer annyi tömörítéssel és várakozással (28 tömörítés 18 helyett). 40% alatt a megtakarítás alig nő.
- **Egy hosszú beszélgetésben egy tömörítés gyorsan megtérül.** Az élő próbánkban egy 452k tokenes kérés beolvasása körülbelül $0.09-be került, egy a 78k-s új padlón körülbelül $0.016-ba. A tömörítés, körülbelül $0.41, nagyjából hat kérés után megtérült.

A legtöbbet az 1M-es ablakon futó hosszú beszélgetésekben hozza, amelyek a tömörítés után is folytatódnak. Keveset vagy semmit nem hoz egy rövid beszélgetésben, egy véget érni készülő munkamenetben, vagy egy 200k-s ablakon, ahol a védőfeltétel távol tartja. És többe is kerülhet, mint amennyit spórol, ahol a munkának az épp megbeszélt részletekre van szüksége: egy hosszú hibakeresésnél, egy sok fájlon átívelő, félkész szerkesztésnél.

A visszajátszás számai felső határt adnak a pénzre: nem látja a tömörítés után újraolvasott fájlokat, az elveszett részleteket és a válaszok minőségét. Ahol ezek többet számítanak, kapcsold ki az `Automatika` beállítást: a panel ekkor csak jelez.

## Az oldal a panelen

Nyomd meg a `t`-t, aztán a `Kontextus` sort. Az oldal, felülről lefelé:

| Sor | Mit mutat |
|---|---|
| `Kontextus` | Az arányt és a tokeneket az ablakhoz képest (`~`, amíg becsült), `▲` jelet és sárga arányt 75%-tól vagy a jelzéssel. Megnyomva tömörít, megerősítés után. Amíg egy tömörítés vár vagy fut: `‖ sorban`, aztán `tömörít`. |
| `▲ érdemes tömöríteni` | A jelzéssel: mennyit spórol kérésenként egy most indított tömörítés. |
| `Padló` | Amit egy kérés közvetlenül az utolsó tömörítés után vitt, vagy `a következő kérés méri`. |
| `Következő` | Hol van a pont (`~500.0k fölött`); ha a kontextus már túl van rajta, mi jön a kör végén; `a Claude Code sajátja, a határ közelében`, ha a pont 90% fölött van. |
| `Utolsó tömörítés` | Mennyi ideje volt, bárki indította. |
| `Beállítások` | Melyik beállítások érvényesek: `Globális` vagy `Helyi munkamenet`. |
| `Küszöb`, `Automatika`, `Hang`, `Buborék` | Az érvényes beállítások, mindegyik egy sorral róla. |

A `h` megnyitja az oldal súgóját, amely minden sort elmagyaráz; a `t` visszavisz az optimalizálások oldalára.

## Kockázatok

- **A tömörítés részleteket töröl.** A modell újraolvashat fájlokat, újra kérdezhet, és néha hibázhat. A panel alapból magától tömörít, és a súgója megmondja, mibe kerül ez; ahol a munkához kellenek a részletek, kapcsold ki az `Automatika` beállítást, és helyette jelzést kapsz.
- **A várakozás.** Egy tömörítés körülbelül 80 másodpercig tart. A kör végén indul, és az az üzenet, amelyet közben begépelsz, sorban áll.
- **A jelzés zavaró lehetne**, ha gyakran jönne. A padló fölötti védőfeltétel és a 10 perces szünet megritkítja, és ciklusonként egyszer jön.
- **A Claude Code megváltoztathatja a saját tömörítését.** A 90%-os plafon és a padló mérése nem függ attól, hogyan tömörít.

## Amit nem tesz

- **Nem használ több rögzített szintet.** Az utolsó padló fölötti védőfeltétel helyettesíti őket, bármely ablakon.
- **Nem tömöríti a subagenteket.** Csak a fő beszélgetést.
- **Nem tömörít kör közben.** Csak a kör végén.
- **Nem változtatja meg a Claude Code beállításait vagy környezeti változóit.** A saját beállításai a modéi, a `/config`-ban.
- **Nem tömörít tétlenségben.** Ezt a Claude Code maga teszi, körülbelül egy óra után.

## Költség és adatok

- **Az oldal ingyenes.** A használatot olvassa, amelyet a Claude Code a munkamenetről jelent; nincs modellhívás, nincs hálózati hívás.
- **Egy tömörítés egy összefoglaló hívásba kerül**, amely a munkamenetedben fut, mintha begépelted volna: az élő próbánkban 452k tokennél, a Claude Opus 5.5-ön körülbelül $0.41 (API-árakon).
- **Mit őriz:** a globális beállításokat a Claude Code felhasználói beállításai között (`/config`), és ennek a munkamenetnek a két beállításkészletét a munkamenet adatai között, a mod saját tárolójában. A beszélgetés szövegét nem.
