# Agent Tree // Forge

**Se allt. Styr varje agent. Använd färre tokens.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#installera)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#installera)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#installera)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#se-den-i-aktion)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#användning)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#hur-den-beter-sig)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#se-den-i-aktion)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#användning)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#kunskapsbas)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#tokendiet)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Din kontrollcentral för Claude Code.*

Observerbarhet i realtid · Interaktiv agenthantering · Inbyggd integration i terminalen

**Agent Tree // Forge** är en mod (ett plugin) för [Claude Code](https://claude.com/claude-code) som lägger till en levande sidopanel i dess terminal. Panelen visar allt som den aktuella sessionen kör som ett enda träd: huvudkonversationen, varje subagent och workflow-körning, och advisorns anrop. Var och en kommer med sin modell, effort, status, aktuellt verktyg och kontextanvändning, under en rubrik med sessionens kontext, användningsgränser och kostnad.

**Vad den är bra för**

**Se vart dina tokens tar vägen. Använd sedan färre.**

I en lång Claude Code-session betalar varje anrop på nytt för allt det bär med sig: projektets instruktioner, verktygslistan och hela konversationen. Agent Tree // Forge visar vart pengarna tar vägen, och skär bort det som inte behövs.

| Funktion | Vad den sparade åt oss | Priset |
|---|---|---|
| [Kunskapsbas](#kunskapsbas): en liten kärna; resten läses bara av den uppgift som behöver det | **20% av kostnaden** under en vecka av verkligt arbete ($123 av $604) | skillsens körningar, när du startar dem |
| [Komprimering vid en tröskel](#komprimering-vid-en-tröskel): på ett 1M-fönster komprimerar den av sig själv vid 50% | **15–18% av huvudkonversationernas kostnad** i en omspelning av verkliga utskrifter (en övre gräns) | ett sammanfattningsanrop (för oss ungefär $0.41, från 452k tokens till 17k) |
| [Tokendiet](#tokendiet): vid ett tryck utelämnar den det som projektet aldrig använder | **ungefär 4.8k tokens från varje anrop**, för oss ungefär $9 i veckan | inget: den anropar ingen modell |

De tre skär i olika delar av ett anrop (instruktionerna, konversationen, verktygslistan), så de fungerar sida vid sida, men deras andelar avser olika helheter och kan inte läggas ihop. Siffrorna kommer från vårt eget arbete, och dina kan skilja sig: därför räknar kunskapsbasens optimerare först ut, utifrån ditt projekts eget arbete, om en uppdelning lönar sig. Varje mätning är offentlig, med sin metod, sin kostnad och sina misstag: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sv.md).

**Se och styr**
- **Vad Claude gör, i realtid:** varje agent, subagent och workflow-körning i ett enda träd, med sin modell, effort, status och det verktyg den kör just nu.
- **Förbrukningen med en blick:** kontextfönstret, användningsgränserna på 5 timmar och 7 dagar med sina nollställningstider, den uppskattade kostnaden och advisorns anrop.
- **Styrning från panelen:** byt sessionens modell, effort eller advisor, välj vad nya subagenter får, flytta en pågående agent till en annan modell, skicka ett meddelande till en agent, eller komprimera med ett tryck.
- **En agent som har fastnat:** `↻3` bredvid en agent när samma fel har kommit tillbaka tre gånger, så att du ser det innan den bränner fler tokens.
- **Projektets instruktioner hålls aktuella:** skills som, utifrån själva arbetet, sätter upp, kontrollerar och utökar den kunskapsbas som Claude Code läser in i varje session.

**Var och med vad**
- Claude Code 2.1.328 eller nyare, i dess terminalgränssnitt, på Windows, macOS eller Linux. Den körs på Claude Codes mods-API, som är i tidig åtkomst och kan ändras mellan versioner.
- Panelen dockas bredvid chatten i fullskärmsläge när terminalen är tillräckligt bred (ungefär 110 kolumner); annars öppnar `/tree` den (se [Visas inte panelen?](#visas-inte-panelen-skriv-tree)).
- Dess gränssnitt talar 24 språk. Den kommer i ett sci-fi-utseende, Forge HUD, eller ett klassiskt, med valfria ljud och aviseringar.

Den bevakar, och ändrar inget om du inte väljer något i panelen (inte heller ett verktyg som Tokendieten utelämnar, utan bara vid ditt tryck). Den gör inga egna modellanrop: kunskapsbasens skills och `/compact` körs i din session när du trycker på dem, när modden komprimerar vid tröskeln (på som standard; en brytare stänger av det), eller, med ett av två alternativ som är avstängda som standard, när modden startar en skill. Dess enda nätverksanrop är en daglig kontroll av dess egen uppdatering, som du kan stänga av (se [Uppdateringar](#uppdateringar) och [PRIVACY.md](../PRIVACY.md)).

---

## Innehållsförteckning

- [Vad är nytt?](#vad-är-nytt)
- [Se den i aktion](#se-den-i-aktion)
- [Installera](#installera)
  - [Visas inte panelen? Skriv `/tree`](#visas-inte-panelen-skriv-tree)
- [Hur den beter sig](#hur-den-beter-sig)
- [Utseende och ljud](#utseende-och-ljud)
- [Aviseringar på Windows](#aviseringar-på-windows)
- [Användning](#användning)
- [Alternativ](#alternativ)
  - [Globalt eller bara den här sessionen](#globalt-eller-bara-den-här-sessionen)
- [Uppdateringar](#uppdateringar)
- [Kunskapsbas](#kunskapsbas)
- [Tokendiet](#tokendiet)
- [Komprimering vid en tröskel](#komprimering-vid-en-tröskel)
- [Tokenoptimering](#tokenoptimering)
- [Utveckla](#utveckla)
- [Nyckelord](#nyckelord)
- [Stöd projektet](#stöd-projektet)
- [Licens](#licens)

---

## Vad är nytt?

Vad som ändrats i varje version, den nyaste först, står i [RELEASE_NOTES.md](RELEASE_NOTES.sv.md). Guiderna till kunskapsbasens skills, Tokendieten och kontextsidan finns också i [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sv.md), [TOKEN_DIET.md](TOKEN_DIET.sv.md), [CONTEXT.md](CONTEXT.sv.md), och hur vi mäter vad de sparar, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sv.md).

## Se den i aktion

**Video.** En kort video, berättad på engelska, visar agentträdet i arbete. Klicka på bilden för att se den på YouTube. Kunskapsbasen, Tokendieten och kontextsidan har var sin video i sina egna avsnitt längre ned.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: agentträdet, 1 minut 24 sekunder"></a></p>

**Trädet** (1:24). Varje agent i ett enda träd, rubriken, en agent som väntar på godkännande eller har kört fast på ett fel, styrning från panelen, en workflow-körning.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD medan Claude arbetar: rubriken med modell, kontext, gränser och advisor; agentträdet med en komet som rör sig nedför dess linjer; loggen som skriver in sin nyaste rad"></p>

**Medan Claude arbetar.** Rubriken sammanfattar sessionen: modellen och effort, kontextens fyllnad, användningsgränserna och advisorn. Under den är varje agent en rad med sin modell, sitt aktuella verktyg och sin kontextanvändning, och en komet rör sig nedför trädets linjer. En agent som gång på gång kör in i samma fel får ett gult `↻` och antalet (här utforskaren, `↻4 · samma fel 4×`). Loggen längst ned skriver in vad som just hänt.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="En valpanel som fälls ut under rubriken: sessionens modell, den som används upplyst"><br><b>Valpaneler.</b> En <code>▾</code> öppnar en panel under rubriken: sessionens modell, effort eller advisor, eller vad nya subagenter får. Att välja ett kör samma kommando som du skulle skriva (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), och rubriken visar det som väntande tills det träder i kraft.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Meddelandepanelen längst ned i panelen: en effort-rad och ett meddelande som skrivs till en agent"><br><b>Ett meddelande till en agent.</b> <code>✎</code> på en agents rad öppnar en meddelandepanel längst ned i panelen. En pågående agent läser meddelandet vid sitt nästa steg, och en klar återupptas med det, på den effort som valts ovanför fältet.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="En workflow-körning som en rad med sina agenter under sig och en trupp-stapel över deras tillstånd"><br><b>Workflow-körningar.</b> En workflow-körning är en rad: dess namn, dess agenter räknade efter tillstånd, dess tid och en trupp-stapel över deras tillstånd. Dess agenter som arbetar hänger under den, och ett tryck på raden visar alla.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Ett tomt träd med en radar som sveper bredvid orden Inga subagenter än"><br><b>Ett tomt träd.</b> Tills den första subagenten startar sveper en radar bredvid “Inga subagenter än.” Rubriken och loggen fungerar som vanligt.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Kunskapsbassidan: vad varje session läser in, den senaste kontrollens omdöme, skillsens knappar och alternativen; en snabb kontroll väntar på varvet, körs och ändrar omdömet till låt den vara"><br><b>Kunskapsbassidan.</b> <code>t</code>, sedan <code>Kunskapsbas</code>: vad varje session läser in, den senaste kontrollens omdöme och vad som ändrats, med en knapp för varje skill. Här väntar <code>► snabb</code> på att Claudes varv ska ta slut, körs, och dess omdöme ändras från “städa den för hand” till “låt den vara”.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Tokendieten: fyra nya förslag på optimeringssidan, sedan dess sida; en server och ett verktyg utelämnas, och verktyget återställs"><br><b>Tokendieten.</b> <code>t</code>, sedan <code>Tokendiet</code>: vad varje anrop bär som projektet aldrig använder. Här visar optimeringssidan <code>▲ 4 nya</code>; på sidan utelämnas en MCP-server och ett inbyggt verktyg med <code>► utelämna</code>, och verktyget återställs med <code>↺ återställ</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Uppstartssekvensen: titeln skrivs in, systemen rapporterar OK, sedan ritas panelen upp"><br><b>Uppstarten.</b> Första gången panelen öppnas startar Forge HUD upp: titeln skrivs in, systemen rapporterar, sedan ritas panelen upp. Alternativet Rörelse, eller Claude Codes inställning för minskad rörelse, stillar denna och varje annan effekt.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Installera

Från en terminal:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Inuti en session:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Visas inte panelen? Skriv `/tree`

Panelen öppnas av sig själv bara när en session startar, i Claude Codes fullskärmsläge, i en terminal som är ungefär 110 kolumner bred eller mer. Överallt annars visas först ingenting, och det är väntat:

- **Skriv `/tree` i prompten.** Det öppnar panelen: bredvid chatten i en bred fullskärmsterminal, annars inline ovanför prompten. `/tree close` stänger den, och `/tree` tar tillbaka den.
- **Nyss installerad i en pågående session?** Kör `/reload-plugins` eller starta om Claude Code först, så att modden läses in.
- **Inget `/tree`-kommando?** Om ett annat plugin redan använder namnet är modens kommando `/forge-tree`.
- **Öppna vid start** (ett alternativ, på som standard; `o` i panelen, eller `/config`) avgör om den alls öppnas av sig själv.

## Hur den beter sig

Modden bevakar. Den ändrar något bara när du väljer det i panelen:
- sessionens modell, effort eller advisor (den kör `/model`, `/effort` eller `/advisor` åt dig, som om du skrivit dem);
- modellen och effort som nya subagenter får, för sessionen;
- en pågående subagents modell, från dess nästa anrop;
- ett meddelande du skickar en agent från panelen, och den effort det går med;
- modens egna alternativ, på dess alternativsida (som `/config` ställer in dem);
- en komprimering av konversationen, när du bekräftat den i dess panel (den kör `/compact`, som om du skrivit det; ett pågående varv håller den till sitt slut);
- en komprimering vid den tröskel du ställt in, med dess brytare `Själv` på (på som standard; avstängd ger den ett tips i stället; se [Komprimering vid en tröskel](#komprimering-vid-en-tröskel));
- en kunskapsbas-skill, från dess sidas `►` (den kör skillen, som om du skrivit den);
- de två inställningarna i ett projekts kunskapsbaspolicy (`AI/README.md`): lärandeläget och storleksgränserna, var och en med en säkerhetskopia först.

Bara tre alternativ låter modden starta något av sig själv: två en kunskapsbas-skill, båda avstängda som standard (se [Kunskapsbas](#kunskapsbas)), och ett en komprimering, påslaget som standard (se [Komprimering vid en tröskel](#komprimering-vid-en-tröskel)). Varje annan hook skickar vidare sin händelse oförändrad, och det gör även ett fel i modden.

## Utseende och ljud

Den kommer i ett sci-fi-utseende, **Forge HUD**: en titelrad med en statuslampa, märkta skenor mellan grupperna, LED-staplar, huvudsessionen som en violett kärna vid trädets rot, paneler i hörnparenteser, en neonpalett och en marinblå platta på ett mörkt tema. Och den rör sig: en komet rör sig nedför varje linje i trädet, kärnan slår medan Claude arbetar, nya loggrader skriver in sig, en ny agents namn materialiseras, en klar blixtrar till, en misslyckad glitchar, paneler fälls ut, en skanlinje passerar, en radar sveper ett tomt träd, och panelen startar upp första gången den öppnas. Det klassiska utseendet är ett alternativ bort, och alternativet Rörelse stillar allt. Den kan också spela **sci-fi-ljud** för det som händer: ett advisor-anrop, en agent som startar, blir klar, misslyckas eller väntar, slutet på ett varv, ett rött larm, kontexten som når komprimeringens tröskel, panelen som startar upp. De är på som standard, utom för advisorns anrop och en ny agents start; varje ljud har sin egen brytare.

Den skickar också **aviseringar** genom Claude Codes egen aviseringskanal, så att de når dig även borta från terminalen: när en agent väntar på dig, en agent eller en workflow-körning misslyckas, en workflow-körning blir klar, huvudsvaret på din prompt är klart (inte när du stoppade det med Esc, och inte för ett varv som en bakgrundsuppgift väckte), eller ett rött larm uppstår. Ett slag kommer högst var 10:e sekund (inställningen Intervall på aviseringssidan: av, 5, 10, 20, 30 eller 60 sekunder); det som kommer under tiden slås samman med nästa. I Claude-skrivbordsappen visas en avisering bara om du inte kommit tillbaka till sessionen inom 20 sekunder (eller intervallet, där det är kortare); en terminal visar den genast, så som dess aviseringskanal tillåter. Där Claude Code saknar kanal i terminalen (Windows Terminal, till exempel) visar modden på Windows den själv som en Windows-avisering (se [Aviseringar på Windows](#aviseringar-på-windows)). De är på som standard, och varje avisering har sin egen brytare; aviseringssidan visar hur det gick med den senaste.

## Aviseringar på Windows

Claude Code skickar en avisering genom den kanal som dess inställningar anger (`/config` → Notifications). Lämnad på `auto` hittar den kanalen ingenting i Windows Terminal, så av sig själv skulle ingen avisering visas där. I så fall visar modden sina aviseringar själv:

- **Som en Windows-avisering**, genom Windows PowerShell, som följer med Windows 10 och 11 (ingen modul att installera). Windows listar den under **Windows PowerShell**, med titeln `Agent Tree // Forge`.
- **Tyst**, eftersom modens egna ljud talar för den (med Ljud på).
- **En per slag** i aviseringscentret: en nyare ersätter den äldre, så att de inte hopar sig.
- **Genast**: en terminal har inget "bara när du är borta", så med standardbrytarna ger slutet på varje huvudsvar också en. Vilken händelse som helst kan stängas av på aviseringssidan (`o`, sedan `Aviseringshändelser`).
- **Bara där Claude Code saknar kanal**: aldrig när du stängde av aviseringar i Claude Code, och inte heller när du valde en kanal där, till exempel terminalklockan.
- **Windows avgör om bannern visas**: i Stör ej, eller med aviseringar avstängda för Windows PowerShell, landar den bara i aviseringscentret.

Aviseringssidan visar hur det gick med den senaste under sin rubrik (`senast: ✓ skickad som Windows-avisering`, eller varför ingenting visades), och `►` där skickar ett test av vilken händelse som helst nu.

## Användning

- I fullskärmsläge öppnas panelen bredvid chatten när en session startar, om terminalen är tillräckligt bred (ungefär 110 kolumner eller mer).
- Annars, eller efter att du stängt den, öppna den med `/tree`. Stäng den med `/tree close`.
- Tryck `ctrl+x tab` för att fokusera panelen. Sedan:
  - `↑` / `↓` flyttar mellan panelens knappar (en agents rad har två eller tre: raden, `✎` och en pågående agents modell).
  - `Enter` eller ett klick öppnar en agents utskrift i huvudvyn.
  - Raden `main` går tillbaka till konversationen.
  - `f` visar eller döljer klara agenter.
  - `l` visar eller döljer loggen. Både `f` och `l` kommer ihåg sitt läge till nästa sessioner.
  - `o` öppnar alternativsidan: varje alternativ i modden, växlat eller stegat med ett tryck (`på`/`av`, `− 5 +`), och språket. Valen går in i Claude Codes inställningar, som `/config` sparar dem, för varje session. Dess rad `Ljudhändelser ▸` öppnar ljudsidan: varje ljud med `►` för att höra det nu och sin egen brytare. Dess rad `Aviseringshändelser ▸` öppnar aviseringssidan: varje avisering med `►` för att skicka ett test nu (en toast säger om det gick iväg, och genom vilken kanal) och sin egen brytare.
  - `t` öppnar optimeringssidan, en rad för varje sätt att använda färre tokens. `Kunskapsbas` öppnar kunskapsbassidan (se [Kunskapsbas](#kunskapsbas)), och `Kontext` kontextens sida: komprimera nu, och tröskeln där panelen säger att det lönar sig att komprimera (se [Komprimering vid en tröskel](#komprimering-vid-en-tröskel)). En gul `▲` bredvid `t` säger att någon av dem behöver ses över.
  - `h` öppnar förklaringen; den säger också hur man stänger panelen (`/tree close`) och öppnar den igen (`/tree`). På en sida (alternativ, ljud, aviseringar, optimeringar, kunskapsbas, kontext) öppnar `h` den sidans egen hjälp, som förklarar varje rad och knapp.
  - En hjälp eller en sida som är högre än panelen bläddras: `j` går en sida ned, `k` en sida upp, och raden `▲  ▼  9–16 / 34` ovanför tangenterna gör detsamma. Ingenting utelämnas.
  - På sidorna är det som kan tryckas på cyan: `►` kör något nu, `●` markerar värdet som används, och `○` ett annat som ett tryck väljer.
- `▾Opus 5.5 · ▾xhigh` på andra raden: tryck på modellen eller effort för att välja en annan i en panel under rubriken. Panelen kör `/model` eller `/effort` åt dig, så Claude Code sparar också valet som standard för nya sessioner, som det gör när du skriver dem. Tills det trätt i kraft visar raden det som väntande (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: tryck på den för att välja advisor (Fable, Opus, Sonnet) eller stänga av den; panelen kör `/advisor` åt dig.
- `▾47%` på kontextraden: tryck på den för att komprimera konversationen. En panel under rubriken säger vad komprimeringen läser och ber dig bekräfta (`► komprimera nu`); panelen kör sedan `/compact` åt dig. Medan Claude arbetar väntar den på varvets slut (`‖ i kö`), sedan säger raden `komprimerar`. Där kontexten har nått komprimeringens tröskel pulserar `▾` (se [Komprimering vid en tröskel](#komprimering-vid-en-tröskel)).
- `agenter  modell: ▾auto   effort: ▾auto`: vad nya subagenter får, bara den här sessionen. En modell som väljs här gäller även där Claude ber om en annan (inte för forkar, återupptagna körningar eller workflow-agenter). En effort som väljs här följer med varje anrop från de subagenter som startar efteråt; agenter som redan arbetar behåller sin. Ett `/resume` för tillbaka sessionens val.
- `▾Haiku 5.5 · low` på en pågående subagents rad: tryck på modellen för att byta den agenten till en annan från dess nästa anrop (`auto` ger den tillbaka sin egen). En ny modell läser agentens kontext på nytt till sitt eget pris. Resten av raden öppnar fortfarande agentens utskrift. En pågående agents effort kan inte bytas: Claude Code behåller den nivå dess körning startade med.
- `✎` på en agents rad: skriv ett meddelande till den agenten. En inramad panel öppnas längst ned i panelen, med den effort det ska skickas med (`auto` behåller agentens egen), och under den ett fält på tre rader som rullar (`↑` / `↓` flyttar i det); `Enter` skickar, `Shift+Enter` börjar en ny rad, `×` stänger. En pågående agent läser det vid sitt nästa anrop; en klar återupptas med det. Loggen noterar varje skickat meddelande; ett som inte levererades håller panelen öppen och säger varför. Det du skrev behålls medan panelen är stängd.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` är en workflow-körning: en rad för hela körningen, med dess namn, när den startade (där det finns plats), hur många agenter den startade och hur de ligger till, och dess tid. Under den finns de agenter som arbetar, väntar eller misslyckats; de klara räknas bara. Tryck på raden för att visa alla dess agenter, och igen för att fälla ihop dem (`f` visar varje körnings). Workflow-skriptets beskrivning står på raden under. Loggen noterar när en körning startar och hur den slutar, inte var och en av dess agenter. En körnings agenter tar inget meddelande och inget modellbyte: i ett test nådde ett meddelande till en inte workflowet utan startade en andra körning av den agenten efteråt.
- `+ n till` längst ned i trädet, där panelen inte rymmer varje agent: tryck på den för att bläddra genom hela trädet, en rad per agent, med rubriken och tangentraden kvar på plats. `▲` och `▼` bläddrar sidan (varje sida behåller sista raden från den före), `×` går tillbaka. När allt ryms igen (en högre panel, agenter som blir klara) går panelen tillbaka av sig själv.
- `▾en` i slutet av översta raden är panelens språk. Tryck på det (ett klick, eller `ctrl+x tab`, pilarna och `Enter`) och välj ett av 24 i panelen som öppnas under rubriken: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Valet behålls för varje session. Tills du väljer följer panelen Claude Codes inställning `language`, sedan systemets visningsspråk, annars engelska.

| Tecken | Betydelse |
|---|---|
| `⠹` | kör (snurran ritas i modellens färg) |
| `✓` | klar (grön) |
| `✗` | misslyckades |
| `■` | stoppad (gul) |
| `◌` | startar (i modellens färg) |
| `‖` | väntar |
| `○` | inaktiv (i modellens färg) |
| `◆` | advisor-anrop (ett verktyg på servern; Claude avgör när det anropas). Precis under kontextraden visar advisorns block dess modell, hur många anrop huvudsessionen och agenterna gjorde, det senaste anropet (vem, hur länge sedan, hur länge) och anropens genomsnittliga längd |
| `◆2` | bredvid en agent: den frågade advisorn två gånger |
| `ctx` | andel av kontextfönstret som väder, token-weathers skala: ☀ <25% gul, ☁ <50% cyan, ☂ <75% blå, ☇ <90% magenta, ↯ 90%+ röd |
| `643.6k / 1M` | kontextraden: tokens i bruk över fönstret, som token-weather-bandet skriver dem |
| `▾47%` | kontextens andel; tryck på den för att komprimera konversationen (kör `/compact` när du bekräftar); den pulserar där det lönar sig att komprimera (komprimeringens tips) |
| `‖ i kö` / `komprimerar` | en komprimering du bett om, som väntar på varvets slut, sedan körs; en kunskapsbas-skill visar `‖ i kö`, sedan en snurra, på samma sätt |
| `▲ +23.7k` / `▼` | hur kontexten växte eller krympte under det senaste huvudvarvet (en komprimering krymper den) |
| `~` | kontextandelen är en lokal uppskattning: direkt efter en start, ett `/resume`, ett `/clear` eller en komprimering, tills det första svaret mäter den |
| `≈$` | uppskattning av kostnaden på klientsidan, inte fakturan |
| `session` / `alla` | planens användning, en rad per fönster (sessionens 5 timmar; veckans, som räknar varje modells användning): en stapel och den använda andelen (grön, gul från 60%, röd från 90%; båda är alternativ), sedan när den nollställs, den lokala tiden (en annan dag med sitt namn: `fredag 18:12`) och hur länge till (`nollställs 16:24 · om 2h12min`). Smala paneler kallar dem `5h` och `7d`. Raderna visas när ett svar rapporterat gränserna, och bara på en prenumeration; från en sessions start visas de senast kända, märkta `~` (fönster som redan nollställts utelämnas), tills ett svar bekräftar dem. Ett /resume eller /clear behåller dem: de tillhör kontot, inte sessionen |
| `▾en` | panelens språk; tryck på det för att välja ett av 24 |
| `▾Opus 5.5` / `▾xhigh` | sessionens modell och effort; tryck för att ändra dem (kör `/model` / `/effort`) |
| `→ Sonnet` | en modell eller effort som panelen bett om, tills den trätt i kraft |
| `◆ ▾Fable 5.2` | advisorn; tryck för att ändra den eller stänga av den (kör `/advisor`) |
| `agenter ▾auto` | vad nya subagenter får, den här sessionen: deras modell och effort |
| `▾Haiku 5.5` | på en pågående agents rad: byt dess modell från dess nästa anrop |
| `▾→Sonnet` | ett byte för en pågående agent, tills ett anrop har gått med det |
| `✎` | bredvid en agents modell: skicka den ett meddelande (en klar återupptas) |
| `▣` | en workflow-körning, dess agenter under den, i trädlinjens färg (röd när den misslyckades); tryck för att visa alla dess agenter |
| `× 6  4✓ 1⠹ 1✗` | en workflow-körnings agenter: hur många den startade, sedan hur många som är klara (grön), arbetar (modellens färg), misslyckade (röd); väntande `‖` och stoppade `■` i gult |
| `▲  ▼  9–16 / 34  ×` | hela trädet en sida i taget, efter ett tryck på `+ n till`: bläddra sidan, vilka rader som visas av hur många, tillbaka |
| `▲  ▼  9–16 / 34` | en hjälp eller en sida som är högre än panelen; `j` och `k` bläddrar sidan också |
| `►` | på en sida: kör något nu (en skill, ett ljud, en testavisering, en komprimering) |
| `●` / `○` | på en sida: värdet som används / ett annat, som ett tryck väljer |
| `▲` bredvid `t` | en av optimeringssidorna behöver ses över: kunskapsbasen (en storleksgräns passerad, ett omdöme som kräver arbete, en komprimering att lära av), Tokendieten (nya förslag) eller kontexten (komprimeringens tips) |
| `↻3` bredvid en agent | samma fel kom tillbaka 3 gånger i dess senaste anrop (Tokendietens slingtecken; det bevakar bara) |
| `· high` | effort, bredvid sessionens och varje agents modell: low, med, high, xhigh, max (smal panel: lo, md, hi, xh, mx) |

## Alternativ

De ställs in på panelens alternativsida (`o`) eller från `/config`; båda sparar dem på samma sätt. De är **globala**: Claude Code behåller dem i dina användarinställningar (`~/.claude/settings.json`, under `pluginConfigs`), för varje session och varje projekt. En kopia som körs med `--plugin-dir` behåller sina egna (`forge-agent-tree@inline`), skilda från en installerad.

| Alternativ | Standard | |
|---|---|---|
| Öppna vid start | på | Öppna panelen när en interaktiv session startar |
| Forge HUD | på | Sci-fi-utseendet; av: det klassiska utseendet. På ett ljust eller ANSI-tema behåller det Claude Codes namngivna färger och ritar ingen platta |
| Rörelse | på | Snurran medan Claude arbetar; ett ljus som löper längs staplar på tre rutor eller mer, och en puls nedför varje linje i trädet, även i vila. Claude Codes inställning för minskad rörelse stänger också av den |
| Bredd | 56 | Kolumner som den dockade panelen ber om; en bredd som dragits för hand vinner |
| Loggrader | 5 | Hur många loggrader panelen visar (0 till 20; den smala vyn högst en); 0 döljer loggen |
| Gränser: gul från | 60 | Andelen (%) från vilken sessionens eller alla-modellers stapel blir gul, och HUD:ens lampa visar OBS |
| Gränser: röd från | 90 | Andelen (%) från vilken den blir röd, och lampan visar KRITISK; över den gula |
| Ljud | på | Varje ljud i panelen på en gång; varje händelse har sin egen brytare på ljudsidan: agent klar, agent misslyckades, agent väntar, tur klar, rött larm, komprimering och uppstart är på, advisor-anrop och agent startad är av. macOS spelar dem själv, Windows genom PowerShell, Linux genom `paplay` eller `aplay` |
| Aviseringar | på | Varje avisering på en gång, genom Claude Codes aviseringskanal (`/config`); varje händelse har sin egen brytare på aviseringssidan, alla på: agent väntar, fel, workflow klart, tur klar, rött larm; och Intervallet där, 10 sekunder som standard, är hur ofta ett slag högst kommer. Texten namnger agenten, workflow-körningen eller början på din prompt. På Windows, där Claude Code saknar kanal i terminalen, visar modden den som en Windows-avisering genom PowerShell (se [Aviseringar på Windows](#aviseringar-på-windows)) |
| Rad ovanför prompten | på | Medan panelen är stängd läser en rad ovanför prompten som token-weathers gör, med panelens egen kontextstapel där token-weather ritar sitt diagram, och de agenter som arbetar efter den: `☁ Molnigt  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k senaste varvet  ⠹ 2 kör · 1 väntar`. Där token-weathers egen rad också finns behåller den här bara de agenter som arbetar |
| Automatisk uppdatering | på | En gång om dagen kontrollerar en kopia installerad från marketplace GitHub efter en nyare version och installerar den (se [Uppdateringar](#uppdateringar)) |
| Kunskapsbas: kontroll med | skript | Hur kunskapsbaskontrollen räknar när dess sida startar den: `skript` (Node; exakt, färre tokens) eller `modell` (inget Node; fler tokens, mindre exakt). `av` visar inga aktuella siffror på sidan, bara den senaste rapportens, och ingen automatik (se [Kunskapsbas](#kunskapsbas)) |
| Kunskapsbas: automatik | på | Räknar kunskapsbassidans siffror på nytt vid en start, efter ett varv som redigerade en kunskapsbasfil, och på sin timer; problem sätter en gul `▲` bredvid `t`. Den läser bara filer och kostar inga tokens |
| Kunskapsbas: timer | 10 | Med automatiken på räknar den också var så många minuter (0, 5, 10 eller 30), så att en ändring gjord i en annan editor också syns |
| Kunskapsbas: autokontroll | av | Med automatiken på startar modden vid nya problem den snabba kontrollen själv, en gång för varje tillstånd hos kunskapsbasen, när Claude är inaktiv. Den kostar tokens |
| Kunskapsbas: autolärande | av | Efter att konversationen komprimerats startar modden lärandet själv i slutet av varvet, en gång per komprimering. Den kostar tokens |
| Tokendiet | på | Mäter vad varje anrop bär som det här projektet aldrig använder, ur projektets lokala utskrifter; inga tokens (se [Tokendiet](#tokendiet)) |
| Tokendiet: slingtecken | på | `↻n` bredvid en agent när samma fel kom tillbaka n gånger i dess senaste 40 anrop; det bevakar bara |
| Tokendiet: utelämna verktyg | på | Föreslår de verktyg och MCP-servrar som projektet aldrig använt; `► utelämna` tar ett ur det här projektets sessioner, `↺ återställ` för tillbaka det. Av: inget föreslås eller utelämnas |
| Komprimering: tröskel | 50 | Vid ett varvs slut, från denna andel (%) av kontextfönstret, säger panelen att det lönar sig att komprimera: rubrikens `▾` pulserar, ett ljud och en toast en gång. 20 till 90 i steg om 5, eller av; aldrig innan kontexten har vuxit 200k tokens över den senaste botten (se [Komprimering vid en tröskel](#komprimering-vid-en-tröskel)) |
| Komprimering: själv | på | Vid tröskeln kör modden `/compact` själv vid varvets slut, i stället för tipset; aldrig medan en subagent eller en workflow-körning arbetar. Det kostar ett sammanfattningsanrop, och detaljer går förlorade |
| Komprimering: toast | på | Tipsets toast, en gång per cykel; ingen medan modden komprimerar själv. Dess ljud finns på ljudsidan (`Komprimering`) |

### Globalt eller bara den här sessionen

Vad panelen ställer in, och hur länge det varar:

| Behålls | Vad | Var |
|---|---|---|
| **Globalt**, varje session | alternativen ovan | Claude Codes användarinställningar (`pluginConfigs`) |
| | panelens språk (`▾en`) | modens egen lagring |
| | sessionens modell (`▾Opus 5.5`), effort (`▾xhigh`) och advisor (`◆ ▾Fable`) | Claude Codes inställningar: panelen kör `/model`, `/effort` och `/advisor`, som sparar dem som standard för nya sessioner |
| | om klara agenter (`f`) och loggen (`l`) visas | modens egen lagring |
| | när den senaste uppdateringskontrollen kördes (en gång om dagen, se [Uppdateringar](#uppdateringar)) | modens egen lagring |
| **Det här projektet** | kunskapsbasens lärandeläge och storleksgränser | projektets policy, `AI/README.md`, som kunskapsbassidan ändrar (med en säkerhetskopia under `AI/.kb/`); alla som arbetar med projektet delar den när den är committad |
| | vilket tillstånd hos kunskapsbasen modden har kontrollerat av sig själv (Kunskapsbas: autokontroll) | modens egen lagring, per projektmapp |
| | Tokendietens mätning, de verktyg du utelämnat eller behållit | modens egen lagring, per projektmapp |
| **Bara den här sessionen** | modellen och effort som nya subagenter får (`agenter  modell: ▾auto   effort: ▾auto`) | modens egen lagring, per session: ett `/resume` för tillbaka dem, en ny session startar på `auto` |
| | en pågående subagent som bytts till en annan modell | den agenten, medan den körs |
| | den effort som skickas med ett meddelande till en subagent | den agentens nästa anrop |
| | komprimeringens inställningar, där `Denna session` gäller på kontextsidan (standard) | sessionens register: ett `/resume` för tillbaka dem; en ny session startar med en kopia av de globala |
| | de workflow-körningar som öppnats eller fällts ihop, vyn som visas (träd, en hjälp, en sida) | tills sessionen tar slut |

## Uppdateringar

Claude Code uppdaterar plugin från en marketplace bara där den marketplacen har automatisk uppdatering på, och för andra marketplaces än de officiella är den av. Så modden kontrollerar själv:

- **När:** en gång om dagen, när en interaktiv session startar; den håller aldrig upp starten.
- **Hur:**
  1. `claude plugin list --json` talar om den installerade versionen, och om den kom från en marketplace. En kopia som körs från en mapp (`--plugin-dir`) uppdateras aldrig.
  2. Ett anrop läser versionen i arkivets `plugin.json` på GitHub.
  3. Bara när den är högre kör den `claude plugin update forge-agent-tree@<marketplace>`.
- **Efteråt:** en avisering säger att den nya versionen är installerad; `/reload-plugins` eller en omstart läser in den. Om uppdateringen misslyckas anger aviseringen kommandot att köra för hand, och den versionen prövas inte igen.
- **Av:** alternativet Automatisk uppdatering (alternativsidan, eller `/config`), eller något av dessa satta: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Integritet:** vad kontrollen skickar och till vem står i [PRIVACY.md](../PRIVACY.md).

Claude Codes egen automatiska uppdatering kan också slås på för den här marketplacen: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Kunskapsbas

Claude Code läser in ett projekts instruktionsfil (`CLAUDE.md`, och det den importerar) i varje session och varje agent den startar. Modden tar med fyra skills som håller den filen liten och aktuell:

- **`forge-kb-init`** sätter upp en liten kärna (`AGENTS.md`) med en karta över ämnesfiler, som en uppgift läser bara när den behöver dem, en policy och en lärandregel. Den ställer några frågor, föreslår filerna och skriver dem först efter att du godkänt. Den skriver aldrig över.
- **`forge-kb-check`** kontrollerar storlek, upprepningar, inaktuell text, motsägelser och döda hänvisningar, och säger om man ska låta den vara, städa den eller dela upp den. Den läser bara.
- **`forge-kb-learn`** behåller det en session lärde ut, efter en sträng ribba och med belägg. Den skriver själv och loggar det, eller föreslår först, som projektets policy säger.
- **`forge-kb-optimize`** delar upp kärnan där det lönar sig: den uppskattar först, ur projektets egna senaste uppgifter, vad som lämnar kärnan mot vad uppgifterna skulle läsa tillbaka, och flyttar texten ord för ord bara där balansen lönar sig. Den delar också upp ämnesfilerna som är över sin storleksgräns, en nivå och efter avsnitt, städar det kontrollen hittade, och går på begäran igenom varje rad. Den skriver bara efter att du godkänt, med en säkerhetskopia.

Tryck `t`, sedan `Kunskapsbas`. Sidan visar vad varje session läser in, den senaste kontrollens omdöme och vad som ändrats sedan, med en knapp för varje skill, och policyns lärandeläge och storleksgränser. Tills kunskapsbasen är uppsatt numrerar ett block `Kom igång` i dess ställe stegen och markerar det som ska tas. En körning är ett vanligt varv i din session och kostar tokens. Ingenting körs av sig självt om du inte slår på ett av två alternativ.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: kunskapsbasen, 1 minut 19 sekunder"></a></p>

**Kunskapsbasen** (1:19). Init frågar och föreslår, en kontroll ger sitt omdöme, arbetet bygger ut den, och optimeraren planerar en uppdelning.

Allt om den, från den första uppsättningen till omdömena, står i [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sv.md).

## Tokendiet

Varje anrop bär sessionens verktyg, listan över de verktyg det kan läsa in vid behov, MCP-servrarnas instruktioner och skill-listan, vare sig arbetet använder dem eller inte. Tokendieten mäter, ur projektets egna sessioner på din dator, vad varje anrop bär som projektet aldrig använder, i tokens per anrop och som en veckokostnad.

- **Verktyg och MCP-servrar** som ingen session använt under minst 10 sessioner över två veckor föreslås: `► utelämna` tar ett ur det här projektets sessioner, `✕ behåll` stoppar förslaget, `↺ återställ` för tillbaka ett. En pågående konversation behåller sina verktyg till sin nästa komprimering, så att dess cache håller.
- **Slingtecknet:** `↻3` bredvid en agent när samma fel kom tillbaka tre gånger i dess senaste anrop. Det bevakar bara.
- **Inget modellanrop, inga tokens, ingen fil skriven.** Arbetsytan, dina egna verktyg och webben föreslås aldrig.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: Tokendiet, 1 minut 34 sekunder"></a></p>

**Tokendiet** (1:34). Det som varje anrop bär med sig men projektet aldrig använder: utelämnas med ett tryck och ges tillbaka lika lätt.

Tryck `t`, sedan `Tokendiet`. Allt om den står i [TOKEN_DIET.md](TOKEN_DIET.sv.md).

## Komprimering vid en tröskel

Varje anrop läser hela konversationen från promptcachen. På ett fönster på 1M kan en konversation växa till hundratusentals tokens innan Claude Code komprimerar den själv (nära fönstrets gräns, eller efter ungefär en timmes inaktivitet), och varje anrop betalar för allt det. En komprimering lämnar en sammanfattning i stället, så de anrop som följer bär mindre.

- **Själv som standard:** vid ett varvs slut, där kontexten har nått tröskeln (50% som standard), kör modden `/compact` själv, utan ljud eller toast; loggen noterar det.
- **Ett tips, med en brytare:** med `Själv` av pulserar rubrikens `▾` i stället, kontextsidan säger vad en komprimering nu sparar per anrop, och ett ljud och en toast kommer en gång. Du avgör: sidans rad `Kontext` komprimerar efter en bekräftelse.
- **Bara där det lönar sig:** aldrig innan kontexten har vuxit 200k tokens över den senaste botten (vad ett anrop bar direkt efter den senaste komprimeringen), aldrig över 90% (Claude Codes egen kommer först), inte medan en subagent eller en workflow-körning arbetar, och inte inom 10 minuter efter den senaste komprimeringen. På ett fönster på 200k gäller detta nästan aldrig, och där räcker Claude Codes egen komprimering.
- **Globalt eller den här sessionen:** inställningarna är den här sessionens egna (standard), eller de globala alternativen (`/config`). En session startar med båda lika och behåller dem genom ett `/resume`. En ändring gjord på sidan stannar i den här sessionen; för att ändra dem för nya sessioner, välj `Global` först, eller ställ in dem i `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: kontextsidan, 1 minut 4 sekunder"></a></p>

**Kontextsidan** (1:04). Hur långt konversationen har kommit, en komprimering vid tröskeln i slutet av ett varv, eller bara ett tips.

En komprimering kostar ett sammanfattningsanrop, och detaljer går förlorade: Claude kan läsa filer på nytt. Tryck `t`, sedan `Kontext`. Allt om den står i [CONTEXT.md](CONTEXT.sv.md); hur vi prissatte den på verkliga utskrifter, i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sv.md#komprimering-vid-en-tröskel).

## Tokenoptimering

Vi arbetar på sätt att använda färre tokens utan att få sämre svar.

- **Optimering av kunskapsbasen** håller det som varje session läser in litet: en kärna, och ämnesfiler som läses bara när en uppgift behöver dem. Uppsättningen, kontrollen, lärandet och optimeraren följer med modden (se [Kunskapsbas](#kunskapsbas)); metoden fungerar också för hand.
- **Tokendieten** mäter vad varje anrop bär som ett projekt aldrig använder, och utelämnar de oanvända verktygen vid ett tryck (se [Tokendiet](#tokendiet)).
- **Komprimering vid en tröskel** komprimerar konversationen så snart det lönar sig att komprimera (på som standard), eller, med den brytaren avstängd, säger när det lönar sig (se [Komprimering vid en tröskel](#komprimering-vid-en-tröskel)).
- **Delegeringstips** är fortfarande på forskningsstadiet. När en uppgift kan delas upp skulle modellen lämna delar av den till subagenter, var och en på en modell och en effort-nivå som passar delen.

Vi dokumenterar det öppet: metoden, mätningarna, kostnaderna och misstagen finns i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sv.md).

## Utveckla

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Filer:
- `hooks/register.tsx`: hookarna.
- `hooks/model.ts`: tillståndsändringar som rena funktioner.
- `hooks/layout.ts`: panelen som rader anpassade till dess kolumner och rader.
- `hooks/format.ts`: namn, tal och bredder; tider på panelens språk.
- `hooks/words.ts` och `hooks/langs-*.ts`: panelens ord på vart och ett av dess 24 språk.
- `hooks/update.ts`: den dagliga uppdateringskontrollen, som rena beslut.
- `hooks/kb/`: kunskapsbasens beslut som rena funktioner, delade av skillsens skript och panelen.
- `scripts/`: skillsens Node-ingång (Node 22.18 eller nyare); den bara läser och skriver filer.
- `skills/forge-kb-*/`: kunskapsbasens skills.
- `types/index.d.ts`: kontraktet för `$.state`.

## Nyckelord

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

## Stöd projektet

**Agent Tree // Forge** utvecklas och underhålls oberoende och tillhandahålls utan kostnad.

Om det här pluginet sparar utvecklingstid åt dig, hjälper din verksamhet eller gör ditt dagliga arbete enklare, överväg att ge arkivet en ⭐ på GitHub.

- ⭐ [Ge arkivet en stjärna](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Dela dina synpunkter och erfarenheter
- 🐛 [Rapportera fel och föreslå förbättringar](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Rekommendera pluginet till andra utvecklare
- ☕ Överväg att sponsra den fortsatta utvecklingen

Även en enkel GitHub-stjärna är ett meningsfullt sätt att säga tack.

**Öppen källkod är gratis att använda, men den är inte gratis att skapa och underhålla.**

---

## Licens

Apache-2.0
