# Agent Tree // Forge

**Láss mindent. Irányíts minden agentet. Költs kevesebb tokent.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#telepítés)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#telepítés)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#telepítés)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#működés-közben)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#használat)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#hogyan-viselkedik)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#működés-közben)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#használat)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#tudásbázis)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokendiéta)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*A küldetésirányító központod a Claude Code-hoz.*

Valós idejű megfigyelhetőség · Interaktív agentkezelés · Natív terminálintegráció

Az **Agent Tree // Forge** egy mod (plugin) a [Claude Code](https://claude.com/claude-code) számára, amely élő oldalpanelt ad a termináljához. A panel egyetlen faként mutat mindent, amit az aktuális munkamenet futtat: a fő beszélgetést, minden subagentet és workflow-futást, és az advisor hívásait. Mindegyik mellett ott a modellje, az effortja, az állapota, az épp használt eszköze és a kontextushasználata, egy fejléc alatt, amely a munkamenet kontextusát, használati limitjeit és költségét mutatja.

**Mire jó**

**Nemcsak látod, mire megy el a token. Kevesebb is megy el.**

Egy hosszú Claude Code-munkamenetben minden kérés újra fizet mindenért, amit visz: a projekt utasításaiért, az eszközlistáért és az egész beszélgetésért. Az Agent Tree // Forge megmutatja, mire megy el a pénz, és lefaragja, ami fölösleges.

| Funkció | Ennyit spórolt nálunk | Ára |
|---|---|---|
| [Tudásbázis](#tudásbázis): kis mag; a többit csak az a feladat olvassa be, amelyiknek kell | **a költség 20%-a** egy hét valós munkáján ($123 a $604-ből) | a skillek futása, amikor elindítod |
| [Tömörítés küszöbnél](#tömörítés-küszöbnél): 1M-es ablakon 50%-nál magától tömörít | **a fő beszélgetések költségének 15–18%-a** valódi átiratok visszajátszásán (felső becslés) | egy összefoglaló hívás (nálunk kb. $0.41, 452k tokenről 17k-ra) |
| [Tokendiéta](#tokendiéta): egy gombnyomásra kihagyja, amit a projekt sosem használ | **kb. 4.8k token minden kérésből**, nálunk kb. $9 hetente | semmi: nem hív modellt |

A három a kérés más-más részét vágja (az utasításokat, a beszélgetést, az eszközlistát), ezért egymás mellett is működnek, de a százalékaik más alapra vonatkoznak, így nem adhatók össze. A számok a saját munkánkból valók, nálad mások lehetnek: ezért a tudásbázis-optimalizáló előbb a projekted saját munkájából számolja ki, megéri-e a felosztás. Minden mérés nyilvános, a módszerrel, a költséggel és a hibákkal együtt: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hu.md).

**Lásd és irányítsd**
- **Élőben, mit csinál Claude:** minden agent, subagent és workflow-futás egy fában, a modelljével, effortjával, állapotával és az épp futó eszközével.
- **A fogyasztás egy pillantásra:** a kontextusablak, az 5 órás és a 7 napos használati limit az újraindulásuk idejével, a becsült költség és az advisor hívásai.
- **Irányítás a panelről:** váltani a munkamenet modelljét, effortját vagy advisorát, megválasztani, mit kapjanak az új subagentek, egy futó agentet másik modellre állítani, üzenetet küldeni egy agentnek, vagy tömöríteni egy gombnyomásra.
- **Elakadt agent:** `↻3` egy agent mellett, ha ugyanaz a hiba háromszor jött vissza, így észreveszed, mielőtt tovább égeti a tokent.
- **Naprakész projektutasítások:** skillek, amelyek felállítják, felmérik és magából a munkából bővítik azt a tudásbázist, amelyet a Claude Code minden munkamenetbe betölt.

**Hol és mivel**
- Claude Code 2.1.328 vagy újabb, a terminálos felületén, Windowson, macOS-en vagy Linuxon. A Claude Code mods API-ján fut, amely korai hozzáférésű, és kiadásról kiadásra változhat.
- A panel teljes képernyős módban a csevegés mellé dokkol, ha a terminál elég széles (körülbelül 110 oszlop); egyébként a `/tree` nyitja meg (lásd [Nem jelenik meg a panel?](#nem-jelenik-meg-a-panel-írd-be-tree)).
- A felülete 24 nyelven beszél. Sci-fi megjelenésben, a Forge HUD-ban, vagy klasszikusban érhető el, opcionális hangokkal és értesítésekkel.

Figyel, és semmit nem változtat, hacsak nem választasz valamit a panelen (a Tokendiéta is csak a gombnyomásodra hagy ki egy eszközt). Saját modellhívást nem indít: a tudásbázis skilljei és a `/compact` a te munkamenetedben futnak, amikor megnyomod őket, amikor a mod tömörít a küszöbnél (alapból bekapcsolva; egy kapcsolóval kikapcsolható), vagy – a két, alapból kikapcsolt beállítás egyikével – amikor a mod elindít egy skillt. Egyetlen hálózati hívása a saját frissítésének napi ellenőrzése, amely kikapcsolható (lásd [Frissítések](#frissítések) és [PRIVACY.md](../PRIVACY.md)).

---

## Tartalomjegyzék

- [Újdonságok](#újdonságok)
- [Működés közben](#működés-közben)
- [Telepítés](#telepítés)
  - [Nem jelenik meg a panel? Írd be: `/tree`](#nem-jelenik-meg-a-panel-írd-be-tree)
- [Hogyan viselkedik](#hogyan-viselkedik)
- [Megjelenés és hang](#megjelenés-és-hang)
- [Értesítések Windowson](#értesítések-windowson)
- [Használat](#használat)
- [Beállítások](#beállítások)
  - [Globális vagy csak ez a munkamenet](#globális-vagy-csak-ez-a-munkamenet)
- [Frissítések](#frissítések)
- [Tudásbázis](#tudásbázis)
- [Tokendiéta](#tokendiéta)
- [Tömörítés küszöbnél](#tömörítés-küszöbnél)
- [Tokenoptimalizálás](#tokenoptimalizálás)
- [Fejlesztés](#fejlesztés)
- [Kulcsszavak](#kulcsszavak)
- [Támogasd a projektet](#támogasd-a-projektet)
- [Licenc](#licenc)

---

## Újdonságok

Hogy melyik verzióban mi változott, a legújabbal kezdve, a [RELEASE_NOTES.md](RELEASE_NOTES.hu.md) írja le. A tudásbázis skilljeinek, a Tokendiétának és a kontextus oldalának az útmutatói is a [`docs/`](./) mappában vannak: [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hu.md), [TOKEN_DIET.md](TOKEN_DIET.hu.md), [CONTEXT.md](CONTEXT.hu.md), és hogy hogyan mérjük, mennyit spórolnak: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hu.md).

## Működés közben

**Videó.** Egy rövid, angol narrációjú videó mutatja az agentek fáját munka közben. A képre kattintva a YouTube-on nyílik meg. A tudásbázisnak, a Tokendiétának és a kontextus oldalának lentebb, a saját szakaszában van egy-egy videója.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Videó: az agentek fája, 1 perc 24 másodperc"></a></p>

**A fa** (1:24). Minden agent egy fán, a fejléc, egy jóváhagyásra váró és egy ugyanabba a hibába futó agent, irányítás a panelről, egy workflow futása.

<p align="center"><img src="hud-working.gif" width="588" alt="A Forge HUD, miközben Claude dolgozik: a fejléc a modellel, a kontextussal, a limitekkel és az advisorral; az agentfa, amelynek vonalain egy üstökös fut le; a napló, amely begépeli a legújabb sorát"></p>

**Miközben Claude dolgozik.** A fejléc összegzi a munkamenetet: a modellt és az effortot, a kontextus telítettségét, a használati limiteket és az advisort. Alatta minden agent egy sor a modelljével, az épp használt eszközével és a kontextushasználatával, és egy üstökös fut le a fa vonalain. Az az agent, amely újra és újra ugyanabba a hibába fut, sárga `↻` jelet és a darabszámot kapja (itt a felderítő agent, `↻4 · ugyanaz a hiba 4×`). Az alul lévő napló begépeli, ami épp történt.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Egy választópanel nyílik ki a fejléc alatt: a munkamenet modelljei, a használt kiemelve"><br><b>Választópanelek.</b> Egy <code>▾</code> panelt nyit a fejléc alatt: a munkamenet modellje, effortja vagy advisora, vagy hogy mit kapjanak az új subagentek. A választás ugyanazt a parancsot futtatja, amit begépelnél (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), és a fejléc függőben lévőként mutatja, amíg életbe nem lép.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Az üzenetpanel a panel alján: egy effort-sor és egy agentnek épp gépelt üzenet"><br><b>Üzenet egy agentnek.</b> Egy agent sorában a <code>✎</code> üzenetpanelt nyit a panel alján. A futó agent a következő lépésénél olvassa el az üzenetet, a befejezett pedig ezzel folytatódik, a mező fölött választott efforttal.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Egy workflow-futás egyetlen sorként, alatta az agentjeivel és az állapotaikat mutató osztagsávval"><br><b>Workflow-futások.</b> Egy workflow-futás egyetlen sor: a neve, az agentjei állapot szerint megszámolva, az ideje, és egy osztagsáv az állapotaikról. A dolgozó agentjei alatta lógnak, és a sor megnyomása mindet megmutatja.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Üres fa, a Még nincs subagent felirat mellett pásztázó radarral"><br><b>Üres fa.</b> Amíg az első subagent el nem indul, egy radar pásztáz a „Még nincs subagent.” felirat mellett. A fejléc és a napló a szokásos módon működik.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="A tudásbázis oldala: amit minden munkamenet betölt, a legutóbbi felmérés ítélete, a skillek gombjai és a beállítások; egy gyors felmérés kivárja a kört, lefut, és az ítélet hagyd így lesz"><br><b>A tudásbázis oldala.</b> <code>t</code>, aztán <code>Tudásbázis</code>: amit minden munkamenet betölt, a legutóbbi felmérés ítélete és hogy mi változott, minden skillhez egy gombbal. Itt a <code>► gyors</code> kivárja Claude körének végét, lefut, és az ítélete „kézzel rendet tenni”-ről „hagyd így”-re vált.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="A Tokendiéta: négy új javaslat az optimalizálások oldalán, aztán a saját oldala; egy szerver és egy eszköz kimarad, az eszköz aztán visszakerül"><br><b>A Tokendiéta.</b> <code>t</code>, aztán <code>Tokendiéta</code>: amit minden kérés visz, de a projekt sosem használ. Itt az optimalizálások oldala <code>▲ 4 új</code> jelzést mutat; az oldalon egy MCP-szervert és egy beépített eszközt a <code>► kihagy</code> kihagy, az eszközt pedig a <code>↺ visszaad</code> visszaadja.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Az indulási folyamat: a cím begépelődik, a rendszerek OK-t jelentenek, aztán a panel kirajzolódik"><br><b>Az indulás.</b> Amikor a panel először nyílik meg, a Forge HUD elindul: a cím begépelődik, a rendszerek jelentenek, aztán a panel kirajzolódik. A Mozgás beállítás, vagy a Claude Code csökkentett mozgás beállítása, ezt és minden más effektust megállít.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Telepítés

Terminálból:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Egy munkameneten belül:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Nem jelenik meg a panel? Írd be: `/tree`

A panel csak akkor nyílik meg magától, amikor egy munkamenet indul, a Claude Code teljes képernyős módjában, egy körülbelül 110 oszlop széles vagy szélesebb terminálban. Máshol először semmi nem látszik, és ez így van rendjén:

- **Írd be a promptba: `/tree`.** Megnyitja a panelt: széles, teljes képernyős terminálban a csevegés mellett, egyébként a szövegben, a prompt fölött. A `/tree close` bezárja, a `/tree` visszahozza.
- **Most telepítetted egy futó munkamenetben?** Előbb futtasd a `/reload-plugins` parancsot, vagy indítsd újra a Claude Code-ot, hogy a mod betöltődjön.
- **Nincs `/tree` parancs?** Ha egy másik plugin már használja ezt a nevet, a mod parancsa `/forge-tree`.
- **Megnyitás induláskor** (beállítás, alapból bekapcsolva; `o` a panelen, vagy `/config`) dönti el, hogy egyáltalán megnyílik-e magától.

## Hogyan viselkedik

A mod figyel. Csak akkor változtat valamit, ha a panelen kiválasztod:
- a munkamenet modelljét, effortját vagy advisorát (helyetted futtatja a `/model`, `/effort` vagy `/advisor` parancsot, mintha begépelted volna);
- az új subagentek modelljét és effortját, a munkamenetre;
- egy futó subagent modelljét, a következő kérésétől;
- egy üzenetet, amelyet a panelről küldesz egy agentnek, és az effortot, amellyel megy;
- a mod saját beállításait, a beállítások oldalán (ahogy a `/config` állítja őket);
- a beszélgetés tömörítését, miután a paneljén megerősítetted (a `/compact` parancsot futtatja, mintha begépelted volna; egy futó kör a végéig visszatartja);
- egy tömörítést az általad beállított küszöbnél, bekapcsolt `Automatika` kapcsolóval (alapból bekapcsolva; kikapcsolva helyette jelzés jön; lásd [Tömörítés küszöbnél](#tömörítés-küszöbnél));
- egy tudásbázis-skillt, az oldala `►` gombjáról (a skillt futtatja, mintha begépelted volna);
- egy projekt tudásbázis-szabályzatának (`AI/README.md`) két beállítását: a tanulási módot és a méretkorlátokat, mindkettőt előbb mentéssel.

Csak három beállítás engedi, hogy a mod magától elindítson valamit: kettő egy tudásbázis-skillt, mindkettő alapból kikapcsolva (lásd [Tudásbázis](#tudásbázis)), a harmadik egy tömörítést, alapból bekapcsolva (lásd [Tömörítés küszöbnél](#tömörítés-küszöbnél)). Minden más hook változatlanul továbbadja az eseményét, és a mod egy hibája esetén is ez történik.

## Megjelenés és hang

Sci-fi megjelenésben érkezik, ez a **Forge HUD**: címsor állapotlámpával, feliratos sínek a csoportok között, LED-sávok, a fő munkamenet lila magként a fa gyökerénél, sarokjelek közé fogott panelek, neon paletta és sötét témán sötétkék alaplap. És mozog: a fa minden vonalán lefut egy üstökös, a mag lüktet, amíg Claude dolgozik, az új naplósorok begépelik magukat, egy új agent neve előtűnik, a befejezett felvillan, a hibás glitchel, a panelek kinyílnak, végigfut egy pásztázó vonal, egy radar pásztázza az üres fát, és a panel az első megnyitáskor elindul. A klasszikus megjelenés egy beállításnyira van, és a Mozgás beállítás mindezt megállítja. **Sci-fi hangokat** is játszhat az eseményekhez: advisor-hívás, egy agent indulása, végzése, hibája vagy várakozása, egy kör vége, vörös riasztás, a tömörítés küszöbét elérő kontextus, a panel bekapcsolása. Alapból be vannak kapcsolva, kivéve az advisor hívását és egy új agent indulását; mindegyiknek saját kapcsolója van.

**Értesítéseket** is küld a Claude Code saját értesítési csatornáján, így a terminálon kívül is elérnek: amikor egy agent rád vár, egy agent vagy workflow-futás hibázik, egy workflow-futás végez, elkészül a promptodra adott fő válasz (de nem, ha Esc-pel leállítottad, és nem egy háttérfeladat által ébresztett körnél), vagy vörös riasztás lép fel. Egy fajtából legfeljebb 10 másodpercenként jön egy (az értesítések oldalán a Szünet beállítás: ki, 5, 10, 20, 30 vagy 60 másodperc); ami közben jön, a következőbe olvad. A Claude asztali alkalmazásban egy értesítés csak akkor jelenik meg, ha 20 másodpercen belül (vagy a szünet alatt, ha az rövidebb) nem tértél vissza a munkamenethez; egy terminál azonnal mutatja, ahogy az értesítési csatornája engedi. Ahol a Claude Code-nak nincs csatornája a terminálban (például a Windows Terminalban), Windowson a mod maga mutatja meg Windows-értesítésként (lásd [Értesítések Windowson](#értesítések-windowson)). Alapból be vannak kapcsolva, és mindegyiknek saját kapcsolója van; az értesítések oldala mutatja, mi lett a legutóbbival.

## Értesítések Windowson

A Claude Code a beállításaiban megnevezett csatornán küldi az értesítést (`/config` → Notifications). Ha `auto` értéken marad, ez a csatorna a Windows Terminalban nem talál semmit, így magától ott nem jelenne meg értesítés. Ilyenkor a mod maga mutatja az értesítéseit:

- **Windows-értesítésként**, a Windows PowerShellen keresztül, amely a Windows 10 és 11 része (nem kell modult telepíteni). A Windows a **Windows PowerShell** alatt listázza, `Agent Tree // Forge` címmel.
- **Csendben**, mert a mod saját hangjai szólnak helyette (ha a Hang be van kapcsolva).
- **Fajtánként egy** az értesítési központban: az újabb lecseréli a régebbit, így nem halmozódnak.
- **Azonnal**: egy terminálnak nincs „csak ha nem vagy ott” módja, így az alapértelmezett kapcsolókkal minden fő válasz vége is hoz egyet. Bármelyik esemény kikapcsolható az értesítések oldalán (`o`, aztán `Értesítés-események`).
- **Csak ott, ahol a Claude Code-nak nincs csatornája**: soha, ha a Claude Code-ban kikapcsoltad az értesítéseket, és akkor sem, ha ott választottál csatornát, például a terminál csengőjét.
- **A Windows dönti el, hogy megjelenik-e a felugró értesítés**: Ne zavarjanak módban, vagy ha a Windows PowerShell értesítései ki vannak kapcsolva, csak az értesítési központba kerül.

Az értesítések oldala a címe alatt mutatja, mi lett a legutóbbival (`utolsó: ✓ Windows-értesítésként elküldve`, vagy hogy miért nem jelent meg semmi), és az ott lévő `►` azonnal küld egy próbát bármelyik eseményből.

## Használat

- Teljes képernyős módban a panel a csevegés mellett nyílik meg, amikor egy munkamenet indul, ha a terminál elég széles (körülbelül 110 oszlop vagy több).
- Egyébként, vagy bezárás után, a `/tree` nyitja meg. A `/tree close` zárja be.
- A `ctrl+x tab` a panelre teszi a fókuszt. Utána:
  - A `↑` / `↓` a panel gombjai között lép (egy agent sorában kettő vagy három van: maga a sor, a `✎`, és egy futó agent modellje).
  - Az `Enter` vagy egy kattintás megnyitja egy agent átiratát a fő nézetben.
  - A `main` sor visszavisz a beszélgetéshez.
  - Az `f` megmutatja vagy elrejti a befejezett agenteket.
  - Az `l` megmutatja vagy elrejti a naplót. Az `f` és az `l` állapotát a következő munkamenetekre is megjegyzi.
  - Az `o` megnyitja a beállítások oldalát: a mod minden beállítását, egy nyomásra kapcsolva vagy léptetve (`be`/`ki`, `− 5 +`), és a nyelvet. A választások a Claude Code beállításai közé kerülnek, ahogy a `/config` menti őket, minden munkamenetre. A `Hangesemények ▸` sora megnyitja a hangok oldalát: minden hang mellett egy `►`, hogy most meghallgasd, és egy saját kapcsoló. Az `Értesítés-események ▸` sora megnyitja az értesítések oldalát: minden értesítés mellett egy `►`, hogy most küldj egy próbát (egy felugró üzenet jelzi, hogy kiment-e, és melyik csatornán), és egy saját kapcsoló.
  - A `t` megnyitja az optimalizálások oldalát, minden tokenspóroló módhoz egy sorral. A `Tudásbázis` a tudásbázis oldalát nyitja meg (lásd [Tudásbázis](#tudásbázis)), a `Kontextus` a kontextus oldalát: azonnali tömörítés, és a küszöb, ahonnan a panel szerint megéri tömöríteni (lásd [Tömörítés küszöbnél](#tömörítés-küszöbnél)). Egy sárga `▲` a `t` mellett azt jelzi, hogy valamelyiküket érdemes megnézni.
  - A `h` megnyitja a jelmagyarázatot; azt is leírja, hogyan zárható be a panel (`/tree close`), és hogyan nyitható meg újra (`/tree`). Egy oldalon (beállítások, hangok, értesítések, optimalizálások, tudásbázis, kontextus) a `h` az adott oldal saját súgóját nyitja meg, amely minden sorát és gombját elmagyarázza.
  - A panelnél magasabb súgó vagy oldal lapozható: a `j` egy oldalt lefelé lapoz, a `k` egy oldalt felfelé, és a gombsor fölötti `▲  ▼  9–16 / 34` sor ugyanezt teszi. Semmi nem marad ki.
  - Az oldalakon az, ami megnyomható, cián színű: a `►` most futtat valamit, a `●` a használt értéket jelöli, a `○` egy másikat, amelyet egy nyomás kiválaszt.
- `▾Opus 5.5 · ▾xhigh` a második sorban: nyomd meg a modellt vagy az effortot, hogy a fejléc alatti panelen másikat válassz. A panel helyetted futtatja a `/model` vagy az `/effort` parancsot, így a Claude Code a választást az új munkamenetek alapértelmezéseként is elmenti, ahogy begépeléskor is. Amíg életbe nem lép, a sor függőben lévőként mutatja (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: nyomd meg, hogy kiválaszd az advisort (Fable, Opus, Sonnet), vagy kikapcsold; a panel helyetted futtatja az `/advisor` parancsot.
- `▾47%` a kontextus sorában: nyomd meg, hogy tömörítsd a beszélgetést. A fejléc alatti panel leírja, mit olvas a tömörítés, és megerősítést kér (`► tömörítés most`); a panel ezután helyetted futtatja a `/compact` parancsot. Amíg Claude dolgozik, kivárja a kör végét (`‖ sorban`), aztán a sor `tömörít` feliratot mutat. Ahol a kontextus elérte a tömörítés küszöbét, a `▾` lüktet (lásd [Tömörítés küszöbnél](#tömörítés-küszöbnél)).
- `agentek  modell: ▾auto   effort: ▾auto`: amit az új subagentek kapnak, csak ebben a munkamenetben. Az itt választott modell akkor is érvényes, ha Claude mást kér (forkokra, folytatott futásokra és workflow-agentekre nem). Az itt választott effort a később induló subagentek minden kérésével megy; a már dolgozó agentek megtartják a magukét. A `/resume` visszahozza a munkamenet választását.
- `▾Haiku 5.5 · low` egy futó subagent sorában: nyomd meg a modellt, hogy azt az agentet a következő kérésétől másik modellre állítsd (az `auto` visszaadja neki a sajátját). Az új modell a saját árán újraolvassa az agent kontextusát. A sor többi része továbbra is az agent átiratát nyitja meg. Egy futó agent effortja nem váltható: a Claude Code megtartja azt a szintet, amellyel a futása indult.
- `✎` egy agent sorában: írj üzenetet annak az agentnek. A panel alján egy szegélyes panel nyílik meg, benne az effort, amellyel küldöd (az `auto` az agent sajátját tartja meg), alatta pedig egy háromsoros, görgethető mező (benne a `↑` / `↓` mozog); az `Enter` elküldi, a `Shift+Enter` új sort kezd, a `×` bezárja. A futó agent a következő kérésénél olvassa el; a befejezett ezzel folytatódik. A napló minden elküldött üzenetet feljegyez; egy kézbesítetlen üzenet nyitva hagyja a panelt, és megmondja, miért. Amit begépeltél, megmarad, amíg a panel zárva van.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` egy workflow-futás: egyetlen sor az egész futáshoz, a nevével, az indulása idejével (ha van hely), azzal, hogy hány agentet indított és azok hol tartanak, és az idejével. Alatta a dolgozó, várakozó vagy hibás agentek állnak; a befejezetteket csak megszámolja. Nyomd meg a sort, hogy az összes agentje látszódjon, és újra, hogy összecsukd (az `f` minden futásét megmutatja). A workflow-szkript leírása az alatta lévő sorban áll. A napló feljegyzi, mikor indul egy futás és hogyan végződik, de az egyes agentjeit nem. Egy futás agentjei nem fogadnak üzenetet és modellváltást: egy tesztben egy ilyen agentnek küldött üzenet nem jutott el a workflow-hoz, hanem utána elindította annak az agentnek egy második futását.
- `+ n további` a fa alján, ahol a panelen nem fér el minden agent: nyomd meg, hogy végiglapozd az egész fát, agentenként egy sorral, miközben a fejléc és a gombsor a helyén marad. A `▲` és a `▼` lapoz (minden oldal megtartja az előző utolsó sorát), a `×` visszavisz. Amint újra minden elfér (magasabb panel, végző agentek), a panel magától visszavált.
- `▾en` a felső sor végén a panel nyelve. Nyomd meg (kattintással, vagy a `ctrl+x tab`, a nyilak és az `Enter` segítségével), és válassz egyet a 24 közül a fejléc alatt megnyíló panelen: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. A választás minden munkamenetre megmarad. Amíg nem választasz, a panel a Claude Code `language` beállítását követi, aztán a rendszer megjelenítési nyelvét, végül az angolt.

| Jel | Jelentés |
|---|---|
| `⠹` | fut (a pörgő jel a modell színében) |
| `✓` | kész (zöld) |
| `✗` | sikertelen |
| `■` | leállítva (sárga) |
| `◌` | indul (a modell színében) |
| `‖` | vár |
| `○` | tétlen (a modell színében) |
| `◆` | advisor-hívás (szerveroldali eszköz; Claude dönti el, mikor hívja). Közvetlenül a kontextus sora alatt az advisor blokkja mutatja a modelljét, hogy a fő munkamenet és az agentek hány hívást tettek, az utolsó hívást (ki, mennyi ideje, mennyi ideig) és a hívások átlagos hosszát |
| `◆2` | egy agent mellett: kétszer kérdezte az advisort |
| `ctx` | a kontextusablak telítettsége időjárásként, a token-weather skálája szerint: ☀ <25% sárga, ☁ <50% cián, ☂ <75% kék, ☇ <90% bíbor, ↯ 90%+ piros |
| `643.6k / 1M` | a kontextus sora: a használt tokenek az ablakhoz képest, ahogy a token-weather sávja írja |
| `▾47%` | a kontextus aránya; nyomd meg a beszélgetés tömörítéséhez (megerősítés után a `/compact` parancsot futtatja); lüktet, ahol megéri tömöríteni (a tömörítés jelzése) |
| `‖ sorban` / `tömörít` | egy általad kért tömörítés, amely a kör végére vár, aztán fut; egy tudásbázis-skill ugyanígy előbb `‖ sorban`, aztán pörgő jelet mutat |
| `▲ +23.7k` / `▼` | mennyit nőtt vagy csökkent a kontextus az utolsó fő körben (egy tömörítés csökkenti) |
| `~` | a kontextus aránya helyi becslés: közvetlenül egy indulás, egy `/resume`, egy `/clear` vagy egy tömörítés után, amíg az első válasz meg nem méri |
| `≈$` | helyi költségbecslés, nem a számla |
| `munkamenet` / `összes` | az előfizetés használata, ablakonként egy sor (a munkamenet 5 órája; a hét, amely minden modell használatát számolja): egy sáv és a felhasznált arány (zöld, 60%-tól sárga, 90%-tól piros; mindkettő beállítás), aztán hogy mikor indul újra, helyi időben (más nap a nevével: `péntek 18:12`), és mennyi idő múlva (`újraindul 16:24 · 2ó12p múlva`). Keskeny panelen a nevük `5ó` és `7n`. A sorok azután jelennek meg, hogy egy válasz jelentette a limiteket, és csak előfizetésnél; egy munkamenet indulásától a legutóbb ismertek látszanak `~` jellel (a már újraindult ablakok nélkül), amíg egy válasz meg nem erősíti őket. A /resume vagy a /clear megtartja őket: a fiókéi, nem a munkameneté |
| `▾en` | a panel nyelve; nyomd meg, hogy a 24 közül válassz |
| `▾Opus 5.5` / `▾xhigh` | a munkamenet modellje és effortja; nyomd meg a váltáshoz (a `/model` / `/effort` parancsot futtatja) |
| `→ Sonnet` | egy modell vagy effort, amelyet a panel kért, amíg életbe nem lép |
| `◆ ▾Fable 5.2` | az advisor; nyomd meg a váltáshoz vagy a kikapcsoláshoz (az `/advisor` parancsot futtatja) |
| `agentek ▾auto` | amit az új subagentek kapnak ebben a munkamenetben: a modelljük és az effortjuk |
| `▾Haiku 5.5` | egy futó agent sorában: a következő kérésétől váltja a modelljét |
| `▾→Sonnet` | egy futó agent váltása, amíg egy kérés el nem ment vele |
| `✎` | egy agent modellje mellett: üzenet küldése neki (a befejezett folytatódik) |
| `▣` | egy workflow-futás, alatta az agentjei, a fa vonalainak színében (pirosan, ha hibázott); nyomd meg, hogy az összes agentje látszódjon |
| `× 6  4✓ 1⠹ 1✗` | egy workflow-futás agentjei: hányat indított, aztán hány kész (zöld), dolgozik (a modell színe), hibázott (piros); a várakozó `‖` és a leállított `■` sárgán |
| `▲  ▼  9–16 / 34  ×` | az egész fa oldalanként, a `+ n további` megnyomása után: lapozás, mely sorok látszanak hányból, vissza |
| `▲  ▼  9–16 / 34` | egy panelnél magasabb súgó vagy oldal; a `j` és a `k` is lapoz |
| `►` | egy oldalon: most futtat valamit (egy skillt, egy hangot, egy próbaértesítést, egy tömörítést) |
| `●` / `○` | egy oldalon: a használt érték / egy másik, amelyet egy nyomás kiválaszt |
| `▲` a `t` mellett | valamelyik optimalizálási oldalt érdemes megnézni: a tudásbázist (túllépett méretkorlát, munkát kérő ítélet, tömörítés, amiből tanulni lehet), a Tokendiétát (új javaslatok) vagy a kontextust (a tömörítés jelzése) |
| `↻3` egy agent mellett | ugyanaz a hiba 3-szor jött vissza az utolsó hívásaiban (a Tokendiéta hurokjele; csak figyel) |
| `· high` | effort, a munkamenet és minden agent modellje mellett: low, med, high, xhigh, max (keskeny panelen: lo, md, hi, xh, mx) |

## Beállítások

Ezeket a panel beállítások oldalán (`o`) vagy a `/config`-ban lehet megadni; mindkettő ugyanúgy menti őket. **Globálisak**: a Claude Code a felhasználói beállításaid között tartja őket (`~/.claude/settings.json`, a `pluginConfigs` alatt), minden munkamenetre és minden projektre. Egy `--plugin-dir` kapcsolóval futtatott példány a sajátját tartja (`forge-agent-tree@inline`), a telepítettől külön.

| Beállítás | Alapérték | |
|---|---|---|
| Megnyitás induláskor | be | Megnyitja a panelt, amikor egy interaktív munkamenet indul |
| Forge HUD | be | A sci-fi megjelenés; kikapcsolva: a klasszikus. Világos vagy ANSI témán a Claude Code nevesített színeit tartja meg, és nem rajzol alaplapot |
| Mozgás | be | A pörgő jel, amíg Claude dolgozik; a három cellás vagy hosszabb sávokon végigfutó fény, és egy lüktetés a fa minden vonalán, tétlenül is. A Claude Code csökkentett mozgás beállítása is kikapcsolja |
| Szélesség | 56 | Ennyi oszlopot kér a dokkolt panel; a kézzel húzott szélesség az erősebb |
| Naplósorok | 5 | Hány naplósort mutat a panel (0-tól 20-ig; keskeny nézetben legfeljebb egyet); a 0 elrejti a naplót |
| Limit: sárga ettől | 60 | Az arány (%), amelytől a munkamenet vagy az összes modell sávja sárga lesz, és a HUD lámpája FIGYELEM jelzést mutat |
| Limit: piros ettől | 90 | Az arány (%), amelytől piros lesz, és a lámpa KRITIKUS jelzést mutat; a sárga fölött |
| Hang | be | A panel minden hangja egyszerre; minden eseménynek saját kapcsolója van a hangok oldalán: az agent kész, az agent hiba, az agent vár, a kör vége, a vörös riasztás, a tömörítés és az indulás be van kapcsolva, az advisor-hívás és az új agent ki. A macOS maga játssza le őket, a Windows a PowerShellen, a Linux a `paplay` vagy az `aplay` programon keresztül |
| Értesítések | be | Minden értesítés egyszerre, a Claude Code értesítési csatornáján (`/config`); minden eseménynek saját kapcsolója van az értesítések oldalán, mind bekapcsolva: agent vár, hiba, workflow kész, kör vége, vörös riasztás; és az ottani Szünet, alapból 10 másodperc, azt adja meg, egy fajta legfeljebb milyen gyakran jöhet. A szöveg megnevezi az agentet, a workflow-futást vagy a promptod elejét. Windowson, ahol a Claude Code-nak nincs csatornája a terminálban, a mod Windows-értesítésként mutatja meg a PowerShellen keresztül (lásd [Értesítések Windowson](#értesítések-windowson)) |
| Sor a prompt fölött | be | Amíg a panel zárva van, a prompt fölötti sor úgy olvasható, mint a token-weather sora, a panel saját kontextussávjával ott, ahol a token-weather a diagramját rajzolja, utána pedig a dolgozó agentekkel: `☁ Felhős  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k előző kör  ⠹ 2 fut · 1 vár`. Ahol a token-weather saját sora is ott van, ez csak a dolgozó agenteket tartja meg |
| Automatikus frissítés | be | Naponta egyszer a marketplace-ről telepített példány megnézi a GitHubon, van-e újabb verzió, és telepíti (lásd [Frissítések](#frissítések)) |
| Tudásbázis: Felmérés módja | szkript | Hogyan számol a tudásbázis felmérése, amikor az oldala indítja: `szkript` (Node; pontos, kevesebb token) vagy `modell` (Node nélkül; több token, pontatlanabb). A `ki` nem mutat élő számokat az oldalon, csak a legutóbbi jelentését, és nincs automatika (lásd [Tudásbázis](#tudásbázis)) |
| Tudásbázis: Automatika | be | Újraszámolja a tudásbázis oldalának számait induláskor, egy tudásbázis-fájlt szerkesztő kör után és az időzítőjére; baj esetén sárga `▲` kerül a `t` mellé. Csak fájlokat olvas, és tokenbe sem kerül |
| Tudásbázis: Időzítő | 10 | Bekapcsolt automatikával ennyi percenként is számol (0, 5, 10 vagy 30), hogy egy másik szerkesztőben végzett módosítás is látszódjon |
| Tudásbázis: Magától felmér | ki | Bekapcsolt automatikával új baj esetén a mod magától elindítja a gyors felmérést, a tudásbázis minden állapotára egyszer, amikor Claude tétlen. Tokenbe kerül |
| Tudásbázis: Magától tanul | ki | A beszélgetés tömörítése után a mod a kör végén magától elindítja a tanulást, tömörítésenként egyszer. Tokenbe kerül |
| Tokendiéta | be | Méri, mit visz minden kérés, amit ez a projekt sosem használ, a projekt helyi átirataiból; tokenbe nem kerül (lásd [Tokendiéta](#tokendiéta)) |
| Tokendiéta: Hurokjel | be | `↻n` egy agent mellett, ha ugyanaz a hiba n-szer jött vissza az utolsó 40 hívásában; csak figyel |
| Tokendiéta: Eszközök kihagyása | be | Javasolja a projektben sosem használt eszközöket és MCP-szervereket; a `► kihagy` kivesz egyet ennek a projektnek a munkameneteiből, a `↺ visszaad` visszahozza. Kikapcsolva: semmit nem javasol és nem hagy ki |
| Tömörítés: Küszöb | 50 | A kör végén a kontextusablak ezen arányától (%) a panel szerint megéri tömöríteni: a fejléc `▾` jele lüktet, egyszer hang és buborék jön. 20-tól 90-ig, 5-ösével, vagy ki; sosem, mielőtt a kontextus 200k tokennel az utolsó padló fölé nőtt volna (lásd [Tömörítés küszöbnél](#tömörítés-küszöbnél)) |
| Tömörítés: Automatika | be | A küszöbnél a mod a kör végén maga futtatja a `/compact` parancsot a jelzés helyett; sosem, amíg egy subagent vagy workflow-futás dolgozik. Egy összefoglaló hívásba kerül, és részletek vesznek el |
| Tömörítés: Buborék | be | A jelzés buboréka, ciklusonként egyszer; automatikus tömörítéskor nincs. A hangja a hangok oldalán van (`Tömörítés`) |

### Globális vagy csak ez a munkamenet

Amit a panel beállít, és meddig marad meg:

| Megmarad | Mi | Hol |
|---|---|---|
| **Globálisan**, minden munkamenetre | a fenti beállítások | a Claude Code felhasználói beállításai (`pluginConfigs`) |
| | a panel nyelve (`▾en`) | a mod saját tárolója |
| | a munkamenet modellje (`▾Opus 5.5`), effortja (`▾xhigh`) és advisora (`◆ ▾Fable`) | a Claude Code beállításai: a panel a `/model`, `/effort` és `/advisor` parancsot futtatja, amelyek az új munkamenetek alapértelmezéseként mentik őket |
| | hogy látszanak-e a befejezett agentek (`f`) és a napló (`l`) | a mod saját tárolója |
| | mikor futott az utolsó frissítésellenőrzés (naponta egyszer, lásd [Frissítések](#frissítések)) | a mod saját tárolója |
| **Ez a projekt** | a tudásbázis tanulási módja és méretkorlátai | a projekt szabályzata, az `AI/README.md`, amelyet a tudásbázis oldala módosít (mentéssel az `AI/.kb/` alatt); commit után mindenki osztozik rajta, aki a projekten dolgozik |
| | a tudásbázis melyik állapotát mérte fel a mod magától (Tudásbázis: Magától felmér) | a mod saját tárolója, projektmappánként |
| | a Tokendiéta mérése, a kihagyott vagy megtartott eszközök | a mod saját tárolója, projektmappánként |
| **Csak ez a munkamenet** | az új subagentek modellje és effortja (`agentek  modell: ▾auto   effort: ▾auto`) | a mod saját tárolója, munkamenetenként: a `/resume` visszahozza őket, egy új munkamenet `auto` értékkel indul |
| | egy másik modellre váltott futó subagent | az az agent, amíg fut |
| | egy subagentnek küldött üzenet effortja | annak az agentnek a következő kérései |
| | a tömörítés beállításai, ahol a kontextus oldalán a `Helyi munkamenet` van érvényben (ez az alapértelmezés) | a munkamenet saját adatai: a `/resume` visszahozza őket; egy új munkamenet a globálisak másolatával indul |
| | a kinyitott vagy összecsukott workflow-futások, a mutatott nézet (fa, súgó, oldal) | amíg a munkamenet tart |

## Frissítések

A Claude Code csak akkor frissíti a marketplace-ről telepített pluginokat, ha annál a marketplace-nél be van kapcsolva az automatikus frissítés, és a nem hivatalos marketplace-eknél ez ki van kapcsolva. Ezért a mod maga ellenőriz:

- **Mikor:** naponta egyszer, amikor egy interaktív munkamenet indul; sosem tartja fel az indulást.
- **Hogyan:**
  1. A `claude plugin list --json` megmondja neki a telepített verziót, és hogy marketplace-ről jött-e. Egy mappából (`--plugin-dir`) futtatott példányt sosem frissít.
  2. Egyetlen kérés kiolvassa a verziót a repó GitHubon lévő `plugin.json` fájljából.
  3. Csak ha az magasabb, akkor futtatja a `claude plugin update forge-agent-tree@<marketplace>` parancsot.
- **Utána:** egy üzenet jelzi, hogy az új verzió telepítve van; a `/reload-plugins` vagy egy újraindítás tölti be. Ha a frissítés nem sikerül, az üzenet megadja a kézzel futtatandó parancsot, és azt a verziót nem próbálja újra.
- **Kikapcsolás:** az Automatikus frissítés beállítás (a beállítások oldala, vagy `/config`), vagy ezek bármelyike beállítva: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Adatvédelem:** hogy az ellenőrzés mit küld és kinek, a [PRIVACY.md](../PRIVACY.md) írja le.

A Claude Code saját automatikus frissítése is bekapcsolható ehhez a marketplace-hez: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Tudásbázis

A Claude Code egy projekt utasításfájlját (`CLAUDE.md`, és amit importál) minden munkamenetbe és minden általa indított agentbe betölti. A mod négy skillt hoz, amelyek ezt a fájlt kicsiben és naprakészen tartják:

- **`forge-kb-init`**: felállít egy kis magot (`AGENTS.md`) a témafájlok térképével – ezeket egy feladat csak akkor olvassa, ha szüksége van rájuk –, egy szabályzatot és egy tanulási szabályt. Feltesz néhány kérdést, javasolja a fájlokat, és csak a jóváhagyásod után írja meg őket. Sosem ír felül.
- **`forge-kb-check`**: felméri a méretet, az ismétléseket, az elavult szöveget, az ellentmondásokat és a halott hivatkozásokat, és megmondja, hogy hagyd így, tegyél rendet, vagy bontsd szét. Csak olvas.
- **`forge-kb-learn`**: megtartja, amit egy munkamenet tanított, szigorú mérce szerint és bizonyítékkal. Magától ír és naplóz, vagy előbb javasol, ahogy a projekt szabályzata mondja.
- **`forge-kb-optimize`**: felosztja a magot, ahol megéri: előbb a projekt saját friss feladataiból megbecsüli, mi kerül ki a magból ahhoz képest, amit a feladatok visszaolvasnának, és csak ott helyezi át a szöveget szó szerint, ahol a mérleg megéri. Szétbontja a méretkorlátjuk fölötti témafájlokat is, egy szinten és szakaszok szerint, rendbe teszi, amit a felmérés talált, és kérésre minden soron végigmegy. Csak a jóváhagyásod után ír, mentéssel.

Nyomd meg a `t`-t, aztán a `Tudásbázis` sort. Az oldal mutatja, mit tölt be minden munkamenet, a legutóbbi felmérés ítéletét és hogy azóta mi változott, minden skillhez egy gombbal, valamint a szabályzat tanulási módját és méretkorlátait. Amíg a tudásbázis nincs beállítva, a helyén egy `Első lépések` blokk számozza a lépéseket, és megjelöli a következőt. Egy futás a munkameneted szokásos köre, és tokenbe kerül. Magától semmi nem fut, hacsak be nem kapcsolod a két beállítás egyikét.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Videó: a tudásbázis, 1 perc 19 másodperc"></a></p>

**A tudásbázis** (1:19). Az Init kérdez és javasol, a felmérés ítéletet mond, a munka bővíti, az optimalizáló pedig felosztást tervez.

Minden róla, az első beállítástól az ítéletekig, a [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.hu.md) fájlban van.

## Tokendiéta

Minden kérés viszi a munkamenet eszközeit, az igény szerint betölthető eszközök listáját, az MCP-szerverek utasításait és a skillek listáját, akár használja őket a munka, akár nem. A Tokendiéta a projekt saját, a gépeden rögzített munkameneteiből méri, mit visz minden kérés, amit a projekt sosem használ: kérésenként tokenben és egy hét költségeként.

- **Az eszközöket és MCP-szervereket**, amelyeket két hét alatt, legalább 10 munkamenetben egyetlen munkamenet sem használt, javasolja: a `► kihagy` kivesz egyet ennek a projektnek a munkameneteiből, a `✕ megtart` leállítja a javaslatot, a `↺ visszaad` visszahoz egyet. Egy futó beszélgetés a következő tömörítéséig megtartja az eszközeit, így a cache-e megmarad.
- **A hurokjel:** `↻3` egy agent mellett, ha ugyanaz a hiba háromszor jött vissza az utolsó hívásaiban. Csak figyel.
- **Nincs modellhívás, nincs token, nem ír fájlt.** A munkafelületet, a saját eszközeidet és a webet sosem javasolja.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Videó: a Tokendiéta, 1 perc 34 másodperc"></a></p>

**A Tokendiéta** (1:34). Amit minden kérés visz, de a projekt sosem használ: egy gombnyomással kihagyható, és ugyanilyen könnyen visszaadható.

Nyomd meg a `t`-t, aztán a `Tokendiéta` sort. Minden róla a [TOKEN_DIET.md](TOKEN_DIET.hu.md) fájlban van.

## Tömörítés küszöbnél

Minden kérés a prompt-cache-ből olvassa az egész beszélgetést. Egy 1M-es ablakon egy beszélgetés több százezer tokenre nőhet, mielőtt a Claude Code magától tömörítené (az ablak határa közelében, vagy körülbelül egy óra tétlenség után), és minden kérés fizet az egészért. A tömörítés helyette egy összefoglalót hagy, így az utána jövő kérések kevesebbet visznek.

- **Alapból magától:** a kör végén, ha a kontextus elérte a küszöböt (alapból 50%), a mod maga futtatja a `/compact` parancsot, hang és buborék nélkül; a napló feljegyzi.
- **Jelzés, kapcsolóra:** kikapcsolt `Automatika` mellett ehelyett a fejléc `▾` jele lüktet, a kontextus oldala megmondja, mennyit spórolna kérésenként egy most indított tömörítés, és egyszer hang és buborék jön. Te döntesz: az oldal `Kontextus` sora megerősítés után tömörít.
- **Csak ahol megéri:** sosem, mielőtt a kontextus 200k tokennel az utolsó padló fölé nőtt volna (a padló az, amit egy kérés közvetlenül az utolsó tömörítés után vitt), sosem 90% fölött (ott a Claude Code saját tömörítése jön előbb), nem, amíg egy subagent vagy workflow-futás dolgozik, és nem az utolsó tömörítés utáni 10 percen belül. Egy 200k-s ablakon ez szinte sosem teljesül, és ott elég a Claude Code saját tömörítése.
- **Globális vagy csak ez a munkamenet:** a beállítások vagy ennek a munkamenetnek a sajátjai (ez az alapértelmezés), vagy a globálisak (`/config`). Egy munkamenet a kettőt egyformán kezdi, és egy `/resume` után is megtartja őket. Az oldalon tett változtatás ebben a munkamenetben marad; hogy az új munkamenetekre is érvényes legyen, előbb válaszd a `Globális` lehetőséget, vagy állítsd be a `/config`-ban.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Videó: a kontextus oldal, 1 perc 4 másodperc"></a></p>

**A kontextus oldal** (1:04). Hol tart a beszélgetés, tömörítés a küszöbnél egy kör végén, vagy csak egy jelzés.

Egy tömörítés egy összefoglaló hívásba kerül, és részletek vesznek el: Claude újraolvashat fájlokat. Nyomd meg a `t`-t, aztán a `Kontextus` sort. Minden róla a [CONTEXT.md](CONTEXT.hu.md) fájlban van; hogy valódi átiratokon hogyan áraztuk be, a [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hu.md#tömörítés-küszöbnél) fájlban.

## Tokenoptimalizálás

Azon dolgozunk, hogyan lehet kevesebb tokent elhasználni rosszabb válaszok nélkül.

- **A tudásbázis optimalizálása** kicsiben tartja, amit minden munkamenet betölt: egy mag, és témafájlok, amelyeket csak akkor olvas be, ha egy feladatnak kellenek. A felállítás, a felmérés, a tanulás és az optimalizáló a moddal érkezik (lásd [Tudásbázis](#tudásbázis)); a módszer kézzel is működik.
- **A Tokendiéta** méri, mit visz minden kérés, amit egy projekt sosem használ, és gombnyomásra kihagyja a nem használt eszközöket (lásd [Tokendiéta](#tokendiéta)).
- **A tömörítés küszöbnél** tömöríti a beszélgetést, amint megéri (alapból bekapcsolva), vagy ha ez a kapcsoló ki van kapcsolva, megmondja, mikor éri meg (lásd [Tömörítés küszöbnél](#tömörítés-küszöbnél)).
- **A delegálási tippek** még kutatási szakaszban vannak. Ha egy feladat felosztható, a modell részeit subagenteknek adná át, mindegyiket a részhez illő modellen és effort-szinten.

Nyíltan dokumentáljuk: a módszer, a mérések, a költségek és a hibák a [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.hu.md) fájlban vannak.

## Fejlesztés

```bash
claude --plugin-dir .       # betölti a modot ebből a mappából; egy fájl mentése újratölti
claude plugin validate .    # beolvassa a manifestet és a hookmodult, ahogy a motor fogja
claude plugin test .        # lefuttatja a tests/*.test.ts(x) teszteket a motoron
```

Fájlok:
- `hooks/register.tsx`: a hookok.
- `hooks/model.ts`: az állapotváltozások tiszta függvényekként.
- `hooks/layout.ts`: a panel sorokként, az oszlopaihoz és soraihoz méretezve.
- `hooks/format.ts`: nevek, számok és szélességek; idők a panel nyelvén.
- `hooks/words.ts` és `hooks/langs-*.ts`: a panel szavai mind a 24 nyelvén.
- `hooks/update.ts`: a napi frissítésellenőrzés, tiszta döntésekként.
- `hooks/kb/`: a tudásbázis döntései tiszta függvényekként, a skillek szkriptjei és a panel közösen használják őket.
- `scripts/`: a skillek Node-belépési pontja (Node 22.18 vagy újabb); csak fájlokat olvas és ír.
- `skills/forge-kb-*/`: a tudásbázis skilljei.
- `types/index.d.ts`: a `$.state` szerződés.

## Kulcsszavak

Agent Tree // Forge, forge-agent-tree, Forge, Claude Code plugin, Claude Code mod,
Claude Code mods API, Claude Code marketplace, TypeScript, Claude Code agent monitor,
Claude Code usage monitor, Claude Code real-time dashboard, Claude Code subagent visualization,
Claude Code token usage tracker, Claude Code cost tracker, Claude Code context window monitor,
Claude Code agent observability, Claude Code terminal dashboard, Claude Code rate limit monitor,
Claude Code agent management, Claude Code HUD, AI coding assistant, AI agent monitoring,
AI agent observability, multi-agent workflows, real-time agent tree, interactive subagent control,
Claude Code workflow visualization, Claude Code model switching, Claude Code effort control,
Claude Code advisor monitoring, Claude Code agent messaging, Claude Code usage limits,
Claude Code 5-hour and 7-day limits, LLM token usage tracking, LLM cost estimation,
context window visualization, terminal UI, TUI, cross-platform developer tools, Windows, macOS,
Linux, multilingual interface, desktop notifications,
CLAUDE.md, AGENTS.md, Claude Code knowledge base, project instructions, Claude Code skills,
context engineering, token optimization, Claude Code compact.

---

## Támogasd a projektet

Az **Agent Tree // Forge** független fejlesztés, önállóan karbantartva, és ingyenesen elérhető.

Ha ez a plugin fejlesztési időt spórol neked, segíti a vállalkozásodat, vagy könnyebbé teszi a mindennapi munkádat, kérjük, fontold meg, hogy adsz a repónak egy ⭐-ot a GitHubon.

- ⭐ [Csillagozd meg a repót](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Oszd meg a visszajelzésedet és a tapasztalataidat
- 🐛 [Jelents hibákat, és javasolj fejlesztéseket](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Ajánld a plugint más fejlesztőknek
- ☕ Fontold meg a további fejlesztés támogatását

Már egy egyszerű GitHub-csillag is sokat jelentő köszönet.

**A nyílt forráskód ingyen használható, de létrehozni és karbantartani nem ingyenes.**

---

## Licenc

Apache-2.0
