# Tudásbázis

> **Új a 0.2.0-ban.** Négy skill és egy oldal a panelen felállítja, felméri, bővíti és optimalizálja azokat az utasításokat, amelyeket a Claude Code egy projekt minden munkamenetébe betölt. Csak akkor futnak, amikor elindítod őket, vagy ha bekapcsolod a két, alapból kikapcsolt beállítás egyikét. A még el nem készült részeket az [Ami még nincs meg](#ami-még-nincs-meg) szakasz sorolja fel.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Videó: a tudásbázis, 1 perc 19 másodperc"></a><br>Egy 1:19 hosszú videó, angol narrációval.</p>

A Claude Code egy projekt utasításfájlját minden munkamenetbe betölti. Ez a `CLAUDE.md`, minden általa importált fájllal együtt. Minden általános célú subagent és minden workflow-agent újra betölti. Egy ilyen fájl hajlamos addig nőni, amíg a nagy része már nem az épp aktuális feladatról, hanem más feladatokról szól.

A tudásbázis kicsiben tartja. Két része van:
- egy **mag**, amelyre minden feladatnak szüksége van;
- **témafájlok**, amelyeket egy feladat csak akkor olvas, ha szüksége van rájuk.

A magban van egy **térkép**, amely minden témafájlhoz megnevezi azokat a feladatokat, amelyeknek el kell olvasniuk.

A mögötte álló módszer, a mérések és a költségük a [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hu.md#a-tudásbázis-optimalizálása) oldalon vannak.

## Tartalom

- [A felépítés](#a-felépítés)
- [Miért legyen kicsi a mag](#miért-legyen-kicsi-a-mag)
- [Első lépések](#első-lépések)
- [A skillek](#a-skillek)
  - [forge-kb-init: felállítás](#forge-kb-init-felállítás)
  - [forge-kb-check: rendben van?](#forge-kb-check-rendben-van)
  - [forge-kb-learn: folyamatos bővítés](#forge-kb-learn-folyamatos-bővítés)
  - [forge-kb-optimize: felosztás, ahol megéri, és rendrakás](#forge-kb-optimize-felosztás-ahol-megéri-és-rendrakás)
- [Szabályok bizonyítékai](#szabályok-bizonyítékai)
- [A szabályzat két beállítása](#a-szabályzat-két-beállítása)
- [Az oldal a panelen](#az-oldal-a-panelen)
- [Biztonság](#biztonság)
- [Követelmények](#követelmények)
- [Költség és adatok](#költség-és-adatok)
- [Ami még nincs meg](#ami-még-nincs-meg)

## A felépítés

```text
CLAUDE.md          az AGENTS.md-t importálja, semmi mást
AGENTS.md          a mag, minden munkamenetbe betöltődik:
                     mi a projekt; a témafájlok térképe és a triggereik;
                     „Mindig”: egysoros szabályok, amelyeket minden feladat betart; a
                     tudásbázis karbantartásának és a tanulásnak a szabályai; a
                     munkamódszer; ami nem készül el; egy minimális projekttérkép
AI/
  README.md        a szabályzat: mit érdemes leírni, hová kerül, egy bejegyzés
                   formája, a tanulási mód és a méretkorlátok
  <topic>.md       fájlonként egy téma, akkor olvasva, ha egy feladat illik a triggerére
  .kb/             az eszközök munkamappája: mentések, jelentések, állapot, a tanulási napló
```

- **A mag az `AGENTS.md`**, a `CLAUDE.md` pedig csak importálja, mert más kódolóeszközök is az `AGENTS.md`-t olvassák.
- **A térkép teszi működővé.** Minden sora megnevez egy témafájlt és azokat a feladatokat, amelyeknek előbb el kell olvasniuk, például „a fizetési folyamat módosítása, vagy egy visszatérítés”. A feladatokat és a témát nevezd meg, ne csak a fájlokat: a tesztjeinkben az a trigger, amely csak fájlokat nevezett meg, nem lépett működésbe egy olyan feladatnál, amely a témájáról szólt.
- **A „Mindig”** néhány egysoros szabályt tartalmaz, amelyet minden feladatnak be kell tartania, mindegyik a részleteket tartalmazó fájlra mutat. Ide tartozik az a szabály, amelynek megszegése drága, és több témát is átszel. Egy ilyen sor akkor is működött, amikor a témafájlt meg sem nyitották.
- **Oszd meg.** Commitold a `CLAUDE.md`, az `AGENTS.md` és az `AI/` mappát, hogy mindenki, aki a projekten dolgozik, ugyanazokat az utasításokat kapja. Csak az `AI/.kb/` marad ki a verziókezelésből. Az init ezt állítja be, hacsak mást nem kérsz.

## Miért legyen kicsi a mag

- **A mag minden sorát újra és újra kifizeted.**
  - Amikor egy munkamenet vagy egy agent indul, vagy a prompt-cache lejárt, a mag a cache-be íródik. A Claude Code az egyórás cache-élettartamot használja, és a cache írása a bemeneti ár kétszeresébe kerül.
  - Minden más kérésnél a mag a cache-ből olvasódik, a bemeneti ár kis töredékéért.
- **A nyereség ott a legnagyobb, ahol sok kontextus indul hidegen:** subagentek, workflow-agentek, headless futások, lejárt cache. Egy hosszú beszélgetésben a mag a cache-ből olvasódik, ami olcsó, így ott kicsi a megtakarítás. Kontextusbeli helyet viszont minden munkamenet nyer.
- **A témafájlok olvasása is kerül valamibe.** Egy témafájl, amelyet egy feladat elolvas, a kontextusában marad, és az olvasás plusz köröket vehet igénybe. A felosztás csak akkor éri meg, ha a triggerek pontosak. Ha minden feladat minden témafájlt elolvas, semmi nem spórolódik.
- **Nincsenek ígéretek.**
  - Nem ígérünk jobb válaszokat.
  - Előfizetésnél nem tudjuk megmondani, mennyivel lassabban fogynak a használati limitek.

## Első lépések

1. **Telepítsd a modot** (lásd a [README](README.hu.md#telepítés) fájlt). A skillek vele együtt érkeznek.
2. **Nyisd meg az oldalt.** A projekt mappájában nyisd meg a panelt, és nyomd meg a `t`-t (az optimalizálások oldala). Amíg a tudásbázis nincs beállítva, a sora ezt mutatja: `nincs beállítva · ← itt kezdd ▸`. Nyomd meg.
   - Vagy írd be: `/forge-agent-tree:forge-kb-init`; a Claude Code a plugin neve alatt listázza a skilleket.
3. **Kövesd az `Első lépések` blokkot.** Számozza a lépéseket, és megjelöli a következőt: a lépés lüktet, és mellette egy jelzés ezt szavakkal is mondja (`← itt kezdd`). A Felmérés, a Tanulás és az Optimalizálás akkor nyílik meg, amikor az Init megírta a keretet: egy magot szabályzattal. Egy tanulási szabály nélküli mag is számít; az oldal ekkor jelzi, hogy Claude csak kérésre tanul.
4. **Nyomd meg a `► Init` gombot.**
   - Felméri a projektet, és egy üzenetben feltesz néhány kérdést. Bármelyik kérdés kihagyható, és az „alapértékek” is válasz.
   - Aztán javasolja a fájlokat: a fájlfát, minden fájl célját és triggerét, és a mag vázlatát. Még semmit nem ír.
5. **Hagyd jóvá.** Olvasd el a javaslatot, aztán nyomd meg a `► beír` gombot (lüktet, `← ha Claude javasolt`), vagy futtasd újra a skillt a `write` argumentummal.
   - A `► beír` rögtön megjelenik, amint az init köre véget ér, a kérdései után is: az oldal nem tudja megkülönböztetni a kérdéseket egy javaslattól. Akkor nyomd meg, amikor Claude már javasolta a fájlokat.
   - Ha egy `write` semmit nem írt, a `► beír` egyszer visszajön, arra az esetre, ha Claude inkább javasolt. Egy második `write`, amely semmit nem ír, azt jelenti, hogy nem volt mit írni, és a gomb nem jön vissza.
   - Miért kell egy második nyomás: egy skill engedélyei csak abban a körben érvényesek, amelyben elindult.
   - Egy egyszerű „igen” is működik, de akkor a Claude Code minden írás előtt engedélyt kér tőled.
6. **Innentől** az egész oldal látszik:
   - a `► gyors` lüktet, mellette `← következő: egy első ítélet`, az első felmérésig. Felméri a tudásbázist, és ítéletet mond;
   - a tanulás naprakészen tartja (lásd [lent](#forge-kb-learn-folyamatos-bővítés)).

## A skillek

Minden skill a munkameneted szokásos köreként fut, annak modelljén, mintha begépelted volna. A panel gombjai begépelik helyetted. Amíg Claude elfoglalt, a Claude Code a kör végéig sorba állítja a futást.

### forge-kb-init: felállítás

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Amit egy tudásbázis hozzátesz, az nem a kód összefoglalása: a kód leírja önmagát, és egy másolat eltávolodik tőle. Az init három dolgot ír:
1. **A keretet:**
   - a magot a térképével, a karbantartás szabályaival és a tanulási szabállyal;
   - egy `CLAUDE.md` fájlt, amely csak importálja a magot;
   - a szabályzatot;
   - témafájlokat a projekt területeihez.
2. **Amit csak emberek tudnak:** mire való a projekt, a döntéseket és azok okát, és hogy mit nem szabad tenni. Ez a válaszaidból jön, sosem találgatásból.
3. **Egy minimális projekttérképet:** csak azt, amit lassú kideríteni. Vagyis hogyan kell a projektet buildelni, tesztelni és futtatni, a belépési pontjait, és egy rövid táblázatot a legfelső mappákról.

**A lépések:**
1. **Felmérés.** Elolvassa, amit a Claude Code betölt, a témafájlokat, a szabályzatot, más eszközök utasításfájljait, a manifesteket, a CI-t, a dokumentumokat és a mappákat, és az előzmények méretét és korát.
2. **Interjú**, minden kérdés kihagyható:
   - mire való a projekt, és kinek;
   - milyen nyelven beszéljen veled (alapból azon, amelyen írsz), és mi legyen a tudásbázis nyelve (alapból angol);
   - az eddigi döntések, hogy mit nem szabad tenni, és mi nem készül el;
   - a munkamódszer;
   - azok a konvenciók, amelyeket a kód nem mutat;
   - kimaradjon-e a tudásbázis a verziókezelésből (alapból nem);
   - a tanulási mód (alapból magától ír).
3. **Javaslat**, és megállás, amíg jóvá nem hagyod.
4. **Az írás**: előbb mentés, aztán a fájlok, aztán az utóellenőrzés (lásd [Biztonság](#biztonság)).

**Olyan projekten, amelynek már vannak utasításai:**
- **Sosem ír felül.** Amit hozzáad, az a meglévő szöveg mellé kerül, és az utóellenőrzés megnézi, hogy minden korábbi sor megvan-e még. Egy sor át is kerülhetett egy másik fájlba.
- **Egy tartalommal bíró `CLAUDE.md`** szövege szó szerint átkerül az `AGENTS.md`-be, a fájl pedig importtá válik.
- **Egy meglévő `AGENTS.md` vagy szabályzat megmarad.** Csak azokat a keretrészeket javasolja, amelyek hiányoznak belőlük, a saját hangjukon.
- **Más eszközök utasításfájljait** (Copilot, Cursor, Gemini) elolvassa: a projektszabályaikat a forrásukkal együtt javasolja a magba. Egyiket sem törli.
- **Nem bont szét és nem rak rendet.** A felmérést javasolja, amely megmondja, kell-e bármelyik.

**Más nyelven** minden fájl azon a nyelven íródik, egyetlen kivétellel: a szabályzat méretkorlát-sora angolul marad, mert az eszközök olvassák.

### forge-kb-check: rendben van?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Felméri a magot és a témafájlokat, és ítéletet mond.

**Mit vizsgál:**
- **Szkript számolja,** pontosan és ingyen:
  - a méreteket, a projekt méretkorlátaihoz mérve;
  - a szó szerinti ismétléseket;
  - a halott hivatkozásokat nem létező fájlokra és elérési utakra, és egy szakaszra pusztán a címe alapján (`see "Sounds"`), ha az a szakasz egy másik fájlban áll, ahogy egy felosztás hagyja őket;
  - hogy az `AI/.kb/` ki van-e zárva a verziókezelésből;
  - mi változott, mióta a tudásbázist rögzítették, például egy új szakasz a mag végén.
- **A modell ítéli meg:**
  - a más szavakkal megfogalmazott ismétléseket;
  - az elavult szöveget;
  - az ellentmondásokat;
  - hogy a mag mely részei tartoznak csak egyetlen témához: a magnak azt a hányadát, amely szétbontható.
- **A `thorough` argumentummal** legfeljebb 10 állítást a kódon is ellenőriz.

**Csak olvas.** A jelentését írja, és semmi mást, az `AI/.kb/` alá: `check-<time>.md`, mellette egy `.json` fájllal, és `check-latest.json` a panelnek.

**Az ítéletek:**

| Ítélet | Mikor | Mi a teendő |
|---|---|---|
| ▲ **Bontsd szét** | A mag a méretkorlátja fölött van, és legalább a fele szétbontható. Ez az ítélet megelőzi a többit. | Futtasd [az optimalizálót](#forge-kb-optimize-felosztás-ahol-megéri-és-rendrakás): előbb megbecsüli a mérleget, és csak ott helyezi át a szöveget szó szerint, ahol az megéri. |
| ▲ **Bontsd tovább** | Ugyanez, ha már vannak témafájlok. | Ugyanaz. |
| ✓ **Hagyd így** | A mag a méretkorlátján belül van, legfeljebb 5 ismétlés- vagy elavulás-találattal, és hiba nélkül. | Semmi. A jelentés felsorolja a találatokat, ha javítani szeretnéd őket. |
| ✓ **Hagyd így, a korlát fölött** | Ugyanez, de a mag a korlátja fölött van. | Emeld a mag méretkorlátját arra az értékre, amelyet a jelentés javasol: a mag mérete plusz egytized, 5 KB-ra felfelé kerekítve. Használd az oldal `A mag méretkorlátja` sorát, vagy szerkeszd a szabályzat sorát. |
| ▲ **Kézzel rendet tenni** | Több mint 5 találat, vagy egy hiba, de összesen legfeljebb 10. | Javítsd a felsorolt találatokat (mindegyiknél ott a `file:line`), vagy kérd meg Claude-ot, hogy javítsa őket. |
| ▲ **Tegyél rendet** | Összesen több mint 10. | Futtasd az optimalizálót a `tidy` argumentummal: minden találatra javítást javasol, és alkalmazza azokat, amelyeket megtartasz. |

- **Egy hiba a mérettől függetlenül számít:** egy halott hivatkozás, egy ellentmondás, vagy egy állítás, amelynek a kód ellentmond.
- **Az utolsó négy ítélet akkor érvényes**, ha a mag a méretkorlátján belül van, vagy fölötte, de kevesebb mint a fele bontható szét.
- **A küszöbök** (5, 10 és a fele) mérlegelésen alapuló értékek. Néhány projekten állítottuk be őket, és minden projektre ugyanazok.

**Amit kihagy az ítéletből** (új a 0.2.1-ben):
- **A címsorok és egy szétbontott fájl fejsora** nem számít ismétlésnek: egy bontás szándékosan a régi helyén hagyja egy áthelyezett szakasz címsorát.
- **Egy szándékosan megtartott találat:** az a találat, amelyet az optimalizáló rendrakása az okával együtt úgy hagyott, ahogy van, bekerül az `AI/.kb/kept.json` fájlba. A jelentés a „Kept on purpose” alatt sorolja fel, és az ítélet kihagyja, amíg a szövege nem változik. Így az ítélet egy rendrakás után beáll.
- **Egy hivatkozás egy áthelyezett szakasz régi helyén át** a helyén hagyott mutató révén továbbra is odavezet. A jelentés felsorolja a rendrakásnak, amely az új fájlra irányíthatja.
- **A méretkorlátjuk fölötti témafájlok** azzal a lépéssel szerepelnek, amely szétbontja őket (az optimalizáló `plan` lépése). Azt a fájlt, amelyet egy terv egészben hagyott, külön sorolja fel, az okával.

**A becsült megtakarítás.** A jelentés azt is megbecsüli, mennyit spórolt volna egy felosztás. A Claude Code helyi átirataiból visszajátssza a projekt rögzített interaktív munkáját, mintha a mag szétbontható része már témafájlokban lett volna.
- Ez előrevetítés, nem mérés, és az ítélet nem függ tőle.
- Egy előzmények nélküli projekt az eseményenkénti nyereséget kapja (egy cache-elt kérés, egy hidegindítás, egy új agent) és egy példanapot, ekként megjelölve.

**Témafájl-olvasások.** Ahol vannak témafájlok, a jelentés ugyanezekből a helyi átiratokból azt is megszámolja, hogy a legújabb interaktív munkamenetek közül (legfeljebb 30) hány olvasta el az egyes témafájlokat. Azt a fájlt, amelyet legalább a felükben elolvastak, amint 10 munkamenet megvan, megnevezi: lehet, hogy a magba tartozik. Ez mérés, csak felsorolja, és az ítélet nem függ tőle. Csak a fő szál olvasásait számolja, egy subagentéit nem.

**A számolás két módja:**
- **`script`** (az alapértelmezés): a Node számol. Pontos, és kevesebb tokent használ.
- **`model`**: a modell maga számol, Node nélkül. Több tokenbe kerül, és pontatlanabb.
- Ahol a Node hiányzik, a skill ezt jelzi, és felajánlja a modell módot. Sosem vált át magától.

### forge-kb-learn: folyamatos bővítés

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**A mérce.** Egy bejegyzés csak akkor kerül be, ha egy jövőbeli munkamenet öt perc alatt nem tudná kideríteni a kódból, és órákat spórolna vele. Például egy mérés, egy fal, amelybe beleütköztünk, egy elvetett alternatíva (és az oka), vagy egy csapda. A „nincs semmi, amit érdemes megtartani” érvényes és gyakori válasz.

**A tanulás kétféleképpen történik:**
1. **Egy feladat végén, a mag tanulási szabálya szerint**, amelyet az init ír meg. Claude megkérdezi magától, hogy a feladat tanított-e olyat, ami megüti a mércét. Ha igen, Claude beírja oda, ahová tartozik, a bizonyítékával, naplózza, és a válaszát egy sorral zárja, amely megmondja, mit írt. Az előbb javasoló módban ehelyett felsorolja a jelölteket. Ha semmi nem üti meg a mércét, nem mond semmit. Ehhez nem kell külön futás.
2. **A skill, szándékos betakarításhoz:**
   - ennek a munkamenetnek az utolsó betakarítása óta, a legutóbbi tömörítésig (ami utána jött, az még Claude kontextusában van);
   - vagy a projekt egy korábbi munkamenetéből (`session <id>`).

**Hogyan dolgozik a skill:**
- **A munkamenet átiratának kivonatát olvassa:** mindkét fél szavait, minden eszközhívásból egy sort, egy hiba első sorait és a subagentek válaszait. Kihagyja a gondolkodást és az eszközök eredményeit. Egy hosszú munkamenetet részletekben olvas.
- **Előbb javít, aztán bővít.** Ami a munka szerint téves vagy elavult, az kerül előre, minden javítás külön bejegyzésként.
- **Minden jelöltet a helyére irányít:**
  - a magba, csak azt, ami minden feladatot meghatároz;
  - egy témafájlba, oda, ahol az olvasó lesz, amikor szüksége van rá;
  - egy kódkommentbe;
  - az asszisztens személyes memóriájába, arról, hogyan szeret dolgozni egy ember. Ezeket csak felsorolja, nem írja meg;
  - vagy sehová.

**A két mód,** a szabályzatban beállítva:
- **Magától ír** (az alapértelmezés): beírja a bejegyzéseket, és mindegyiket naplózza az `AI/.kb/learn-log.md` fájlban, a legújabbal kezdve. Egy javítás a régi szöveget megőrzi a naplóban.
- **Előbb javasol:** sorszámozva felsorolja a jelölteket a bizonyítékukkal, és megáll. A `► beír`, vagy a skill a `write 1 3` argumentummal, beírja azokat, amelyeket megtartasz.
- **A `propose`** mindig előbb listát ad, a módtól függetlenül.

**Figyeli, amit írt** (új a 0.2.0-ban):
- **Detektor egy parancsról vagy a környezetről szóló szabályhoz** (egy hiányzó program, egy forma vagy kapcsoló, amely egy parancshoz kell, egy elérési út, egy verzió), tervezési döntéshez soha. Lásd [Szabályok bizonyítékai](#szabályok-bizonyítékai).
- **Sosem teszi vissza, amit eltávolítottál.** Ha egy bejegyzés, amelyet a napló szerint ő adott hozzá, eltűnt a tudásbázisból, és nem az optimalizáló helyezte át vagy írta át, a tanulás úgy veszi, hogy te távolítottad el, és nem teszi vissza.

**Amit sosem tesz:**
- **Sosem távolítja el vagy fordítja meg egy ember döntését**, például egy általad megadott szabályt vagy egy „nem csináljuk meg” tételt. Ehelyett felsorolja neked a döntést.
- **Sosem commitol.**

### forge-kb-optimize: felosztás, ahol megéri, és rendrakás

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Két dolgot tesz, és csak a jóváhagyásod után ír:
1. **Felosztás:** azt, amire csak egyes feladatoknak van szükségük, kiviszi a magból témafájlokba, szó szerint, ahol a mérleg megéri. A méretkorlátjuk fölötti témafájlokat is szétbontja.
2. **Rendrakás:** kijavítja, amit a felmérés talált (ismétlések, elavult szöveg, halott hivatkozások), vagy kérésre minden soron végigmegy.

**Miért becsül előbb.** Ha szöveget viszünk ki a magból, azzal annak tokenjeit minden olyan munkamenet minden kérésénél megspóroljuk, amely nem olvassa el. Az a munkamenet, amely mégis elolvassa, visszafizeti a fájl tokenjeit, és minden olvasás plusz köröket vesz igénybe, amelyek mindegyike újraolvassa az egész kontextust. A tesztjeinkben egy felosztás az egyik projekten 20%-ot spórolt, egy másikon 15%-kal többe került: ott kevés került ki a magból, és a legtöbb feladat egyenként visszaolvasta az új fájlokat. Ezért az optimalizáló megbecsüli a mérleget, mielőtt bármit javasolna, és semmit nem javasol, ha nem éri meg.

**A `plan`** (az alapértelmezés) csak olvas:
1. **Minta a projekt saját feladataiból:** a legújabb 30 kérés a Claude Code helyi átirataiból erről a projektről (egy munkamenet első valódi kérése, és minden kérés egy `/clear` vagy egy hosszú szünet után). 10-nél kevesebb esetén a modell maga ír 15 jellemző feladatot, és a jelentés ezt jelzi.
2. **A modell menete:** a mag minden blokkjához egy cél (marad, új témafájl, meglévő témafájl), minden új fájl neve és triggere, és a minta minden feladatához azok a fájlok, amelyeket elolvasna. Az a feladat, amelynek a szövege nem mondja meg, miről szól (egy jóváhagyás, egy „folytasd”), homályosnak jelölve kimarad.
3. **A szabályok, szkripttel:**
   - az a fájl, amelyet a feladatok legalább fele elolvasna, a magban marad;
   - két fájl, amelyet a bármelyiküket olvasó feladatok legalább 70%-a együtt olvas, és az egyik 3 KB alatti, eggyé válik;
   - egy 2 KB alatti fájl ahhoz a fájlhoz csatlakozik, amellyel a legtöbbször együtt olvassák, vagy a magban marad;
   - minden új fájl térképsorát is beszámítja: az minden munkamenetbe betöltődik.
4. **A mérleg:** minden új fájlnál a tokenjei egy olyan munkamenet minden kérésén, amely nem olvassa el, szemben a munkamenet kontextusának 4 plusz körével ott, ahol elolvassák. A munkamenet hossza és kontextusa a projekt saját mediánja, az átirataiból; 3-nál kevesebb rögzített munkamenet esetén alapértékek (40 kérés, 80k tokenes kontextus), és a jelentés ezt jelzi. Az olvasásonkénti 4 kört két projekt mért futásain kalibráltuk. Ahol már vannak témafájlok, és elég munkamenet van rögzítve, a mért olvasási arányukat használja.
5. **Az ítélet:** „bontsd szét”, ha a nettó megtakarítás eléri annak 10%-át, amibe a mag egy munkamenetnek kerül; egyébként „hagyd így”, és ahol a mag a méretkorlátja fölött van, a tanács, hogy emeld meg a korlátot.

A jelentés (`AI/.kb/optimize-<time>.md`) megadja a magot előtte és utána, az új fájlokat a triggereikkel és arányaikkal, hogy mi marad a magban és miért, és a mérleget. Egyetlen feladat szövegét sem mutatja, csak darabszámokat és arányokat.

**A méretkorlátjuk fölötti témafájlok** (új a 0.2.1-ben). A `plan` minden olyan témafájlt is sorra vesz, amely a méretkorlátja fölött van, hacsak egy terv nem hagyta egészben:
- **A modell a fájl vázlatából dolgozik:** a szakaszaiból, egy korlát fölötti szakaszból pedig a nyitó részét és az alszakaszait kapja. Egy részt csak ott olvas el, ahol egy címsor nem mond eleget, az egész fájlt soha.
- **Egy szint, nincs fa.** Egy új fájl a szülője mellé kerül, és a mag térképe a szülő sorában nevezi meg, azzal, hogy mikor kell elolvasni: „Párbeszédablak előtt olvasd el az `AI/FRONTEND_DIALOGS.md` fájlt is.” Egy áthelyezett szakasz címsora a régi helyén marad, alatta ezzel: „Moved word for word to `FRONTEND_DIALOGS.md` on …”, így a régi hivatkozások továbbra is odavezetnek.
- **A méretkorlát dönti el, mi kerül javaslatra; a becslés csak tájékoztat.** Minden tétel megadja, mennyit spórolna vagy mennyibe kerülne a bontás munkamenetenként tokenben, cache-olvasási áron számolva. Egy témafájlért csak akkor fizetsz, ha egy feladat elolvassa, így egy nagy tudásbázison egy bontás gyakran keveset spórol, és a jelentés ezt meg is mondja: „proposed for the size limit”.
- **A mag helye.** Minden új fájl egy mondattal bővíti a mag térképét, minden kérésnél. A modell megtudja, mennyi hely maradt a magban, és néhány tág fájlt előnyben részesít sok szűkkel szemben. A jelentés minden tételnél megadja a mag méretét: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB”.
- **Egészben marad:** az a fájl, amely nem osztható (egy szakasz alszakasz nélkül, vagy egy archívum, amelyet egyetlen feladat sem olvas), egészben marad, az okával. Az a bontás, amely egy fájlt a korlát fölött hagyna, vagy tovább osztja, vagy megmondja, miért marad az a fájl egészben. Az a bontás, amelyet kihagysz a sorszámokból, szintén egészben marad, a te szavadra. Mindegyik bekerül az `AI/.kb/kept.json` fájlba, és nem kerül újra javaslatra, amíg egytizedével nem nő. Ha újra meg akarod terveztetni, nevezd meg: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. A jelentések minden egészben hagyott fájl mellé kiírják ezt a parancsot.

**A `write`** a jóváhagyás: futtasd újra a skillt a `write` argumentummal, vagy nyomd meg a `► beír` gombot. Ha csak egyes tételeket tartanál meg, add meg a sorszámukat: `write 2,4` vagy `write 1-5`. Ami nem szám vagy tartomány, azt elutasítja, és semmit nem ír. A munkát egy szkript végzi, modell nélkül:
- előbb egy mentés;
- a blokkok szó szerint kerülnek át, azok alatt a címsorok alatt, amelyek alatt álltak; minden új fájl a címével és egy sorral kezdődik, amely megmondja, mikor kell elolvasni; a térkép fájlonként egy sort kap, csak a fájllal és a triggerével;
- minden fájl megtartja a sorvégeit;
- **a sorellenőrzés:** a régi mag minden sorának szó szerint meg kell lennie az új fájlokban. Ha egy hiányzik, vagy az utóellenőrzés hibát talál, az írást visszavonja, és visszaállítja a mentést;
- semmit nem ír, ha a tudásbázis a terv óta megváltozott;
- egy témafájl bontása után felsorolja azokat a hivatkozásokat, amelyek egy áthelyezett szakaszt a régi helyén át érnek el (a következő rendrakás felajánlja, hogy az új fájlra irányítsa őket), és azokat a tudásbázison kívüli fájlokat, amelyek egy szétbontott fájlt megneveznek, például egy parancsot vagy egy agentet, hogy kézzel ellenőrizd őket.

**A `tidy`** a legutóbbi felmérés találataiból dolgozik. Ha a felmérés régebbi, mint a tudásbázis legutóbbi módosítása, előbb felmérést kér.
- A modell minden találatra javítást javasol: a pontos régi szöveget, az új szöveget, a fajtáját és az okát.
- **Sosem** talál ki szabályt, nem gyengít egy kötelező előírást, és nem távolítja el egy ember döntését vagy egy „nem csináljuk meg” sort. Egy tervezési döntés akkor is marad, ha a kód már megvalósítja. Egy ellentmondást felsorol neked, de sosem dönti el. Ahol az egyik oldala a szabályzat tanulási sora, az oldal `Tanulás` sora egy nyomással eldönti.
- **Egy találatot meg is tarthat úgy, ahogy van,** az okával: például két azonos formájú bejegyzést, amelyek különböző dolgokat rögzítenek. A `tidy write` rögzíti, és a felmérés kihagyja, amíg a szövege nem változik.
- Sorszámozott listát kapsz. A `tidy write` a megtartandó sorszámokkal (ha nincs megadva: mind), vagy a `► beír`, alkalmazza őket: egy mentés, minden javítás csak ott, ahol a régi szövege pontosan egyszer szerepel, a napló visszajátszása (a régi szövegre alkalmazott javításoknak pontosan az új szöveget kell adniuk), az utóellenőrzés, és egy változásnapló (`AI/.kb/changes-<time>.md`).

**A `tidy full`** a gondos menet minden fájl minden során, csak kérésre: fájlonként egy subagent, ugyanazokkal a szabályokkal, és egy további ellenőrzéssel, hogy minden régi sor vagy megmaradt, vagy egy javítás elszámol vele.
- **Mikor éri meg:** csak egy nagy átalakítás után, például ha sok dokumentumot olvasztottak egybe, egy régi projekt első rendrakásánál, vagy egy nagy felosztás után. Egy kézzel karbantartott tudásbázison keveset hoz: a mérésünkben egyet 0.6%-kal tett kisebbé, és az értékét néhány javítás adta, köztük egy valódi hiba, amelyet a felmérés nem vett észre.
- **Mibe kerül:** körülbelül $3–6 egy 115 KB-os tudásbázisnál, nagyobbnál több. 200 KB fölött előbb megáll a becslésével, és a `tidy full go` (vagy az oldalon az `► indul`) futtatja.
- **Mire figyelj:** olvasd el a sorszámozott listát, mielőtt jóváhagyod. Szöveget ír át, és az ellentmondásokról te döntesz.

**Amit nem tesz:** nem épít fát (minden témafájl egy szinten marad a mag térképe alatt), nem commitol, és nem fut magától: egyetlen beállítás sem indítja el. A teljes menet csak átfogalmaz: semmit nem bont szét.

## Szabályok bizonyítékai

Egy parancsról vagy a környezetről szóló szabály ellenőrizhető azon, amit a munkameneteid tesznek. A tanulás egy ilyen szabályhoz **detektort** ad, a felmérés pedig megszámolja a munkameneteidben, milyen gyakran került elő a szabály, teljesült, vagy mondtak neki ellent.

- **Egy detektor** megnevezi a szabályát (a fájlt, és a szabály első szavait úgy, ahogy ott állnak) és három mintát:
  - `scope`, a parancsokon: mikor számít a szabály (`pytest`);
  - `confirm`, egy ilyen parancson és a kimenetén: a szabály teljesült (`python -m pytest`, és a tesztjei lefutottak);
  - `contradict`, nem kötelező: a szabály nem teljesült, például működött az a mód, amely ellen óv. Az a hiba, amely a szabályt megtanította, megerősíti azt, így sosem ez a `contradict`.
- **Csak bizonyíték alapján kerül be.** A tanulás szkriptje csak ott tart meg egy detektort, ahol a `confirm` mintája a projekt legújabb munkamenetei közül legalább kettőben teljesült, és ezeket a munkameneteket maga nevezi meg. Egy mintának le kell fordulnia, 200 karakter alatt kell maradnia, és nem tartalmazhat ismétlődő csoportot benne lévő ismétléssel (ami a végtelenségig futhatna). Az a detektor, amely ezeken elbukik, kimarad, a szabály pedig úgy marad, ahogy le van írva.
- **Ha bekerült, rögzített.** Később csak a `contradict` mintája változhat: egy javítás csak kivehet egy szabályt a bizonyítékok közül, sosem gyárthat neki bizonyítékot. Egy új detektorhoz új azonosító kell.
- **A felmérés megszámolja** a szkripttel, a legújabb 30 interaktív munkameneten: a jelentésében egy **Rule evidence** szakasz, egy táblázat a szabályokról azzal, hogy mindegyik hány munkamenetben került elő, teljesült és kapott ellentmondást, és a szabályok, amelyek sosem kerültek elő. Az a szabály, amelynek frissebben mondtak ellent, mint amikor utoljára teljesült, találat, 10 munkamenettől: lehet, hogy elavult. Az ítélet nem függ tőle.
- **A panel** az `Utolsó felmérés` alatt mutatja: `szabályok  12 figyelve · ▲ 1 ellentmondva`.
- **A detektorok helyiek**, az `AI/.kb/detectors.json` fájlban, a többi eszköz állapota mellett. A felmérés modell módja (Node nélkül) egyet sem számol.

## A szabályzat két beállítása

A szabályzat (`AI/README.md`) a projekthez tartozik. Ezt mondja ki:
- mit érdemes leírni, és hová kerül;
- milyen formájú egy bejegyzés: a szabály vagy a tény, miért, és honnan tudjuk (mérve, olvasva vagy következtetve);
- előbb javíts, aztán bővíts;
- hogyan írj.

Két sora olyan beállítás, amelyet az eszközök olvasnak:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **A tanulási mód** `writes on its own` vagy `proposes first`.
- **A méretkorlátok:**
  - **Az alapértékek 15 KB a magra és 25 KB egy témafájlra.** Ezek mérlegelésen alapuló értékek, nem mérések.
  - **Egy jól szervezett nagy projektnek tartósan nagyobb magra lehet szüksége.** A felmérés ilyenkor azt mondja, „hagyd így, a korlát fölött”, és új értéket javasol.
  - **A sor nélkül az alapértékek érvényesek.** A `► Init` a meglévő szöveg mellé beírja a sort.
- **A módosításuk:**
  - Az oldal egy nyomásra módosítja bármelyik beállítást, és előbb menti a szabályzatot.
  - A méretkorlátok 5 KB-os lépésekben változnak, a magnál 5–100 KB, egy témafájlnál 10–100 KB között.
  - Vagy szerkeszd kézzel a sort.
- **Mindkét sort csak angolul ismerik fel, úgy, ahogy fent áll.** Egy más nyelven írt tudásbázisban ez a két sor angolul marad.

## Az oldal a panelen

A `t` megnyitja az optimalizálások oldalát, minden tokenspóroló módhoz egy sorral. A `Tudásbázis` sora ezt az oldalt nyitja meg. A `h` az oldal saját súgóját mutatja.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="A tudásbázis oldala a Forge HUD-ban: egy gyors felmérés kivárja a kört, lefut, és az ítéletet kézzel rendet tenni-ről hagyd így-re váltja"></p>

| Sor | Mit mutat |
|---|---|
| `Mindig betöltve` | A mag fájljait, a méretüket és a tokenjeik becslését. Alatta `▲ a 15 KB-os méretkorlát fölött`, ha a mag a korlátja fölött van. |
| `Témafájlok` | Hány van, hol, és mekkora a méretük. `▲ 1 a 25 KB fölött`, ha egy fájl a korlátja fölött van; az a fájl, amelyet egy terv egészben hagyott, nem számít, amíg egytizedével nem nő. |
| `Utolsó felmérés` | Az ítéletet a jelével, és hogy mikor futott. Alatta a becsült megtakarítást, `magától · ≈$0.31` jelzést, ha a mod maga indította a felmérést, és a [szabályok bizonyítékait](#szabályok-bizonyítékai) (`szabályok  12 figyelve · ▲ 1 ellentmondva`), ahol a tanulás detektorokat írt. Egy ellentmondás alatta így áll: `▲ 1 ellentmondás · a te döntésed`; ahol az egyik oldala a szabályzat tanulási sora, egy sor jelzi, hogy a `Tanulás` sor egy nyomással eldönti. Amíg egy ellentmondás áll, az ítélet sosem kap kész jelölést. |
| `Azóta változott` | A tudásbázis rögzítése óta szerkesztett fájlokat és az újakat (`+AI/x.md`). `▲ új szakasz a végén: …`, ha a mag a végén nőtt, ahová nem kellene új tudásnak kerülnie. |
| `Felmérés  ► gyors  ► alapos` | Lefuttatja a felmérést. |
| `Tanulás  ► most  ► javasol` | Lefuttatja a tanulást. A `► most` beír vagy listát ad, ahogy a projekt módja szól. Alatta a tanulási napló utolsó bejegyzése (`utolsó: ✓ 3 bejegyzés`, vagy `utolsó: semmi nem maradt`). |
| `► Init` | Lefuttatja az initet. Mellette `✓ a keret teljes`, vagy hogy mi hiányzik a keretből (`hiányzik: a szabályzat, …`). Egy tanulási szabály nélküli magnál ezt alatta kék sor jelzi: Claude ekkor csak kérésre tanul, és a `► Init` beteszi a szabályt. |
| `► beír` | Akkor jelenik meg, amikor a `► Init` vagy a `► javasol` ebben a munkamenetben befejeződött, és jóváhagyja, amit javasolt. |
| `Optimalizálás  ► terv  ► rendez  ► teljes` | Lefuttatja az optimalizálót: egy tervet, amely szétbontja a magot és a korlátjuk fölötti témafájlokat, egy rendrakást a legutóbbi felmérésből, vagy a teljes menetet, amely csak átfogalmaz. Alatta a teljes menet becslését a tudásbázis méretéből, és az utolsó lépést (`utolsó: ▲ terv: bontsd · 89.5 KB → 10.3 KB · ≈ +50%`, `utolsó: ▲ terv: 5 témafájl bontása · 7 új`, `utolsó: ✓ 2 javítás beírva`, `utolsó: ▲ 31 marad így, jóváhagyásra`, `utolsó: nincs mit javítani · 1 ellentmondás a tiéd`). A gombjai egy első felmérésre várnak. |
| `► beír`, `► indul` (Optimalizálás) | A jóváhagyás, amelyre az optimalizáló utolsó lépése vár: `► beír` egy felosztást javasoló terv, egy javításlista vagy az úgy hagyott találatok után; `► indul` a becslésénél megállt teljes menethez. Lüktet. |
| `Tanulás  ● magától ír  ○ előbb javasol` | A tanulási mód. Egy nyomás módosítja a szabályzat sorát. Akkor látszik, amikor a projektnek már van szabályzata. |
| `A mag méretkorlátja  − 15 KB +` | A mag méretkorlátja. Egy nyomás módosítja a szabályzat sorát. Halvány, és nem gomb, amíg a szabályzatban nincs ilyen sor. |
| `Témafájl méretkorlátja  − 25 KB +` | Ugyanez egy témafájlra. |

- **Egy skill gombjának megnyomása:**
  - Amíg Claude dolgozik, a sor `‖ sorban` jelzést mutat.
  - Amikor a futás elindul, a sor pörgő jelet mutat, amíg meg nem jelenik az eredménye.
- **A jelek:**
  - ami megnyomható, cián színű;
  - a `●` a használt értéket jelöli, a `○` egy másik értéket;
  - a `▲` azt jelenti, hogy valamit érdemes megnézni.
- **Minden skill alatt** egy sor megmondja, mit tesz a fájlokkal: `csak olvas: …` (Felmérés), `AGENTS.md-be vagy AI/-ba ír; ► javasol előbb kérdez` (Tanulás), `bontja a korlát fölötti fájlokat, vagy rendez; ► beír` és `► teljes: csak átfogalmaz · ≈ $… · ritkán éri meg` (Optimalizálás), `javasol, a ► beír után ír; sosem ír felül` (Init).
- **Mi lüktet**, egyszerre csak egy: az optimalizáló `► beír` vagy `► indul` gombja, amíg az utolsó lépése rád vár; különben a `► terv` egy „bontsd szét” ítéletnél, a `► rendez` egy „tegyél rendet” ítéletnél (hacsak nem csak ellentmondások maradtak, amelyeket csak te dönthetsz el), aztán a `► terv`, ahol egy témafájl a méretkorlátja fölött van. Amint az optimalizáló válaszolt a felmérésre, a következő felmérésig pihen. Amíg Claude köre fut, semmi nem lüktet: egy nyomás csak sorban várna. A `► teljes` sosem lüktet: ritkán éri meg.
- **Amíg a tudásbázis nincs beállítva** (egy mag szabályzattal), egy `Első lépések` blokk áll a skillek helyén:
  - számozott lépések: a `► Init`, aztán a Felmérés, a Tanulás és az Optimalizálás, halványan és `az Init után` jelöléssel, gomb nélkül, amíg az init meg nem írta a keretet;
  - a következő lépés lüktet, és mellette egy szöveges jelzés ezt ki is mondja: `← itt kezdd` a `► Init` mellett, aztán `← ha Claude javasolt` a `► beír` mellett;
  - a `► Init` alatt az, ami a keretből hiányzik (`hiányzik: …`); egy olyan projekt, amelynek egyáltalán nincs tudásbázisa, a blokk fölött ezt mondja: „Még semmi nem töltődik be minden sessionbe.”;
  - a tanulási mód és a méretkorlátok akkor jelennek meg, amikor az init megírta a szabályzatot.
  - Begépelve minden skill így is fut: a blokk csak vezet.
  - Amint a keret be van állítva, az oldal teljesen látszik, és a `► gyors` lüktet, mellette `← következő: egy első ítélet`, az első felmérésig.
  - Kikapcsolt Mozgás beállítással semmi nem lüktet; a jelzések maradnak.

**A beállításai** az oldal alján állnak. A `/config`-ban is megvannak, „Knowledge base: …” néven.

| Beállítás | Alapérték | |
|---|---|---|
| Felmérés módja | `szkript` | Hogyan számol a felmérés, amikor egy gomb indítja: `szkript` (Node; pontos, kevesebb token) vagy `modell` (Node nélkül; több token, pontatlanabb). A `ki` nem mutat élő számokat az oldalon, csak a legutóbbi jelentését, és automatikát sem futtat. |
| Automatika | be | Újraszámolja az oldal számait egyszer, amikor egy munkamenet indul, egy tudásbázis-fájlt szerkesztő kör után és az időzítőjére. Baj esetén sárga `▲` kerül a `t` mellé. Csak fájlokat olvas, és tokenbe sem kerül. |
| Időzítő | 10 perc | Bekapcsolt automatikával ennyi percenként is számol (0, 5, 10 vagy 30), hogy egy másik szerkesztőben végzett módosítás is látszódjon. |
| Magától felmér | ki | Bekapcsolt automatikával, ha új bajt talál, a mod magától elindítja a `► gyors` felmérést. A tudásbázis minden állapotára egyszer teszi, amikor Claude tétlen. **Tokenbe kerül**: körülbelül $0.2–0.6 Claude Opus 5.5-ön, API-árakon. |
| Magától tanul | ki | A beszélgetés tömörítése után a mod a kör végén elindítja a tanulást, tömörítésenként egyszer. **Tokenbe kerül.** Amíg ki van kapcsolva, egy tömörítés után egy `▲` jelzi, hogy érdemes lehet lefuttatni a tanulást. |

## Biztonság

- **Minden írás előtt mentés.** Az init, a tanulás, az optimalizáló és az oldal két beállítása mind előbb menti a fájlokat, amelyeket módosítani fog, az `AI/.kb/backup-<time>/` alá. Az utasításfájlok gyakran nincsenek commitolva vagy ki vannak zárva, így nem lehet a gitre hagyatkozni a visszaállításukhoz. Az a futás, amely semmit nem változtatott, törli a mentését.
- **Minden írás után utóellenőrzés.** Az init és a tanulás összeveti a fájlok sorait előtte és utána.
  - **Az initnél ezek hibák:**
    - egy eltávolított vagy lecserélt sor (egy másik fájlba áthelyezett sor rendben van);
    - a szövegben maradt helykitöltő;
    - egy témafájl, amely hiányzik a térképről;
    - egy keret, amelyből hiányzik egy rész.
  - **A tanulásnál ezek hibák:**
    - egy ember döntésének eltávolítása;
    - egy témafájl, amelynek nincs sora a térképen.
  - **Egy javítás megengedett**, és felkerül a napló listájára.
  - **Az optimalizáló felosztását** úgy ellenőrzi, mint az initet (egy sor áthelyeződhet, de sosem tűnhet el), a rendrakását pedig úgy, mint a tanulást. Hiba esetén maga vonja vissza az írást.
  - **Mi történik egy hibával:** a skill a mentésből kijavítja, és újra lefuttatja az utóellenőrzést.
- **Szűk engedélyek.** Minden skill csak ezeket a fájlokat írhatja:
  - a felmérés: `AI/.kb/`;
  - az init és a tanulás: `CLAUDE.md`, `AGENTS.md` és `AI/`;
  - az init ezenkívül a `.gitignore` fájlt is;
  - az optimalizáló: `AI/.kb/` (a válaszai); a szkriptje csak egy általad kért `write` lépésben módosítja a tudásbázist.
  - Minden más nincs előre jóváhagyva: arra a Claude Code szokásos engedélyszabályai vonatkoznak.
- **Az oldal egyetlen fájlt ír:** a szabályzat két sorát, egy nyomásra, mentés után.
- **Soha:** commit, push, a kód módosítása, vagy egy build vagy teszt futtatása.

## Követelmények

- **Claude Code 2.1.328 vagy újabb**, telepített moddal.
- **Node.js 22.18 vagy újabb** a skillek szkriptjeihez, amelyek közvetlenül TypeScriptet futtatnak. Nélküle:
  - a felmérés felajánlja a modell módját;
  - az init és a tanulás a szkript nélkül megy tovább. Előbb így is mentenek minden fájlt, de nincs utóellenőrzés és nincs rögzített állapot, és ezt jelzik is.
- A skillek egyszerű agent skillek. A GitHub Copilot CLI egy tesztben betöltötte őket, de csak a Claude Code támogatott.

## Költség és adatok

- **Egy futás a munkameneted szokásos köre, annak modelljén.** API-árakon tokenbe kerül, előfizetésnél pedig az előfizetésed használati limitjébe számít bele.
- **Mibe kerültek a futások a tesztjeinkben.** Ezek mért példák, nem ígéretek: 2026. november, Claude Opus 5.5, API-árak, néhány projekt.
  - egy init: $0.6–1.0;
  - egy tanulás: $0.25–0.8;
  - egy gyors felmérés: $0.2–0.6;
  - egy optimalizálói terv: $0.6–0.75; egy rendrakás: körülbelül $0.25; egy `write` lépés: $0.15–0.45 (a kör; maga az áthelyezés szkript);
  - egy teljes menet: körülbelül $3–6 115 KB-ra.
- **Az automatika és az időzítője csak fájlokat olvas, és tokenbe sem kerül.** Csak a Magától felmér és a Magától tanul indít magától futásokat, és mindkettő alapból ki van kapcsolva.
- **Mit olvas:**
  - a projekt fájljait;
  - a tanuláshoz és a becsült megtakarításhoz a Claude Code helyi átiratait erről a projektről (`~/.claude/projects/<project>/`);
  - az optimalizáló tervéhez a legújabb kérések szövegét ezekben az átiratokban (legfeljebb 30, mindegyik 400 karakterre vágva), mintaként. Ez a munkameneted modelljéhez kerül, mint bármely fájl, amelyet Claude elolvas; a jelentése csak darabszámokat tartalmaz.
- **Mi hagyja el a gépedet:** semmi azon túl, amit a Claude Code-munkameneted saját modellhívásai küldenek. Lásd [PRIVACY.md](../PRIVACY.md).

## Ami még nincs meg

- **Az optimalizáló mérlege becslés.** Az olvasásonkénti 4 kört két projekten kalibráltuk, a mintája pedig a modell ítélete arról, melyik feladat mely fájlokat olvasná. Egy felosztás után a felmérés „Topic file reads” szakasza mutatja a valódi olvasásokat.
- **Egy témafájl csak a címsorainál bontható.** Egy méretkorlát fölötti szakasz alszakaszok nélkül nem osztható fel, és egészben marad; ha kézzel alszakaszokba rendezed, egy későbbi terv szétbonthatja.
- **Egy témafájl bontása inkább a méretkorlátjáért van, mint a tokenekért.** Egy témafájlért csak akkor fizetsz, ha egy feladat elolvassa, így a becslése csak iránymutatás: a második projektünkön minden javasolt bontás becslése kis veszteség volt.
- **A küszöbök és az alapértelmezett méretkorlátok mérlegelésen alapuló értékek.** Néhány projektből származnak, egy üres projekttől egy olyanig, amelynek a magja 50 KB fölé nőtt.
- **Egy felmérés modellrésze futásonként eltérhet.** A szkriptrésze pontos.
