# Tokendiet

> **Nytt i 0.2.0.** En sida i panelen som mäter vad varje anrop i ett projekt bär utan att använda det, erbjuder sig att utelämna de verktyg som projektet aldrig använder och märker en agent som gång på gång kör in i samma fel. Den läser bara filer på din dator, anropar ingen modell och kostar inga tokens. Den ändrar något först när du trycker på en knapp på dess sida. Delarna som ännu inte är byggda finns under [Vad den inte gör ännu](#vad-den-inte-gör-ännu).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: Tokendiet, 1 minut 34 sekunder"></a><br>En video på 1:34, berättad på engelska.</p>

Varje anrop som Claude Code skickar bär mer än din konversation: beskrivningarna av dess verktyg, listan över de verktyg som kan läsas in vid behov, MCP-servrarnas instruktioner, listan över skills. Det mesta finns där för säkerhets skull. I ett givet projekt behövs mycket av det aldrig.

Tokendieten tittar på vad ett projekts sessioner faktiskt har använt, jämför det med vad varje anrop bär och visar skillnaden, i tokens per anrop och som en veckokostnad. Där belägget är starkt erbjuder den sig att utelämna ett verktyg eller en MCP-server ur projektets sessioner.

Hur vi mätte, och vilka andra sätt att spara tokens vi prövade, står i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sv.md#tokendiet).

## Innehåll

- [Vart tokens tar vägen](#vart-tokens-tar-vägen)
- [Kom igång](#kom-igång)
- [Verktyg](#verktyg)
  - [Mätningen](#mätningen)
  - [När ett verktyg föreslås](#när-ett-verktyg-föreslås)
  - [Utelämna, behåll, återställ](#utelämna-behåll-återställ)
  - [Om ett utelämnat verktyg behövs ändå](#om-ett-utelämnat-verktyg-behövs-ändå)
- [Slingtecknet](#slingtecknet)
- [Inställningarna](#inställningarna)
- [Fördelar och nackdelar](#fördelar-och-nackdelar)
- [Panelens sida](#panelens-sida)
- [Regelbelägg](#regelbelägg)
- [Säkerhet](#säkerhet)
- [Kostnad och data](#kostnad-och-data)
- [Ett exempel](#ett-exempel)
- [Vad den inte gör ännu](#vad-den-inte-gör-ännu)

## Vart tokens tar vägen

- **Varje anrop bär sessionens verktyg.** Ett inbyggt verktygs beskrivning eller, för ett verktyg som läses in vid behov, en rad i listan över sådana verktyg; detsamma för varje MCP-servers verktyg; MCP-servrarnas instruktioner; skill-listan; de egna agenternas beskrivningar.
- **Promptcachen gör detta billigt, inte gratis.** Efter sessionens första anrop läses dessa delar från cachen till en bråkdel av inmatningspriset. De betalas ändå vid varje anrop, och skrivs till cachen på nytt varje gång en session eller en agent startar, eller cachen löper ut. Varje subagent bär sin egen kopia.
- **Panelen rör aldrig verktygen i en pågående konversation.** Att ändra verktygen mitt i en konversation skulle bryta dess cache, vilket kostar mer än det sparar. Ett utelämnat verktyg försvinner från nästa session, eller från konversationens nästa komprimering, när cachen ändå byggs om.
- **En andra, mindre källa är ett fastnat varv:** en agent som kör samma misslyckade kommando om och om igen. Panelen märker den, så att du kan ingripa. Den gör inget åt saken på egen hand.

## Kom igång

1. Öppna panelens optimeringssida med `t`. Dess rad **Tokendiet** visar den oanvända delen, till exempel `~2.4k oanvänt per anrop ▸`.
2. Tryck på raden för att öppna dess sida. Den mäter på nytt när den öppnas; den första mätningen tar några sekunder.
3. Det var allt. Sidan mäter en gång om dagen på egen hand, en stund efter en interaktiv start, och säger till när något är värt en titt: ett gult `▲ 2 nya` på raden och en `▲` bredvid `t` i trädet.

Ett nytt projekt visar `för få sessioner än: 1 av 3` tills tre interaktiva sessioner har registrerats, och föreslår inget förrän belägget nedan finns.

## Verktyg

### Mätningen

- **Vad sessionen läser in** kommer från Claude Code självt: sessionens verktygslista och dess kontextfördelning, båda lästa lokalt, utan något anrop till API:et.
- **Vad projektet använde** kommer från Claude Codes egna utskrifter (transcripts) av det här projektet, på den här datorn: vilka verktyg som kördes, i huvudkonversationen och i varje subagent, vilka skills som startades, vilka agenttyper.
- **Oanvänt** är det sessionen läser in och som ingen av de 30 senaste interaktiva sessionerna använde. Sidan visar det per grupp, verktygen och MCP-servrarna ett och ett, det tyngsta först:
  - **inbyggda verktyg** och **MCP-servrar** (en server räknas bara när inget av dess verktyg kördes): dessa kan utelämnas;
  - **MCP-instruktioner**, **skills** och **agenttyper**: bara mätta, tills vidare.
- **Veckans kostnad** är den oanvända delen gånger huvudkonversationens anrop under de senaste sju dagarna, till cachens läspris, plus en cacheskrivning per session. Den räknar bara huvudkonversationen, så den är en undre gräns, och sidan säger det (`≥ $1.20 i veckan · uppskattning`).
- En storlek som Claude Code inte specificerar uppskattas utifrån verktygets namn och märks med `~`.

### När ett verktyg föreslås

Ett verktyg föreslås för utelämnande bara vid starkt belägg:

- **sedan dess senaste användning har minst 10 interaktiva sessioner under minst 14 dagar** gått utan det;
- ett verktyg som är sällsynt men dyrt att sakna kräver tre gånger så mycket (`NotebookEdit`: 30 sessioner under 42 dagar);
- en MCP-server föreslås som helhet, och bara när inget av dess verktyg kördes.

Sidan för en liten journal över varje session den läst och varje verktygs senaste användningsdag, i 60 dagar. Belägget kan alltså spänna över fler dagar än de 30 sessioner det mäter, och ingen utskrift läses två gånger. På en nyinstallation kommer det första förslaget när 14 dagars historik har samlats.

**Föreslås aldrig**, hur starkt belägget än är: arbetsytan (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), dina egna verktyg (`AskUserQuestion`, planläget, uppgiftslistan, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) och webben (`WebFetch`, `WebSearch`). Ett verktyg som saknas bland dessa skulle genast göra en session sämre.

### Utelämna, behåll, återställ

Under varje förslag:

- **`► utelämna`** tar verktyget, eller varje verktyg i MCP-servern, ur det här projektets sessioner. Det sparas för projektet i panelens egen lagring; ingen fil skrivs, inget ändras i git.
- **`✕ behåll`** behåller det, och sidan föreslår det aldrig igen. Dess `► utelämna` finns kvar, om du ändrar dig.
- **`► utelämna alla`**, bredvid en grupps namn, utelämnar alla gruppens förslag på en gång.

Det som utelämnats visas under **Utelämnade**, med vad det sparar per anrop, och en **`↺ återställ`** under varje; **`↺ återställ alla`** bredvid dess namn återställer dem alla. När ett verktyg återställts kommer det tillbaka och behålls från då.

**När det träder i kraft:** sessionens verktygslista ändras genast, en brytare på sidan likaså. En pågående konversation behåller de verktyg den redan deklarerat fram till nästa komprimering, så att dess cache håller; ett verktyg som den bara listat försvinner ur listan, med en kort not till modellen. En ny session startar utan dem.

### Om ett utelämnat verktyg behövs ändå

Sessionen erbjuder det inte längre, och ett anrop av det nekas med en förklaring. Öppna sidan och tryck `↺ återställ`: nästa session har det igen. Att stänga av **Utelämna verktyg**, eller hela Tokendieten, ger alla verktyg tillbaka på en gång. Det gör också att stänga av modden eller ta bort den: det den utelämnat lever bara medan den körs.

## Slingtecknet

- **Vad den räknar:** varje agents 40 senaste verktygsanrop, huvudkonversationens också. Ett fel är ett anrop som slutade med ett fel, sett till dess första talande rad, med sökvägar, tal och adresser maskerade, så att samma fel känns igen.
- **Vad som inte är ett fel:** ett tillstånd du nekade, ett avbrott (Esc) och en sökning som inte hittade något (`grep`, `rg`, `findstr`, `diff`, `test` utan utdata).
- **`↻3`**, gult, bredvid en agents namn: samma fel kom tillbaka tre gånger i dess senaste anrop. Raden under namnet säger det med ord: `samma fel 3×`.
- **`verkar ha fastnat`**: en strängare bedömning, när fönstret är långt, många filer redigeras om och om igen, felen är täta och en god del av dem upprepas.
- Huvudkonversationens tecken börjar om vid din nästa prompt.
- **Den bevakar bara.** Den stoppar aldrig ett varv eller en agent och skickar inget meddelande. Det är ett tecken som får dig att titta i agentens utskrift och ingripa.

## Inställningarna

Alla tre är på som standard, och alla tre finns överst på Tokendiet-sidan och i `/config`.

| Inställning | Standard | Vad den gör |
|---|---|---|
| Tokendiet (`tokenDiet`) | på | Hela sidan: mätningen, förslagen, slingtecknet. Av: inget läses eller mäts. |
| Slingtecken (`dietLoops`) | på | `↻` bredvid en agent. |
| Utelämna verktyg (`dietTools`) | på | Förslagen och deras knappar, och det som utelämnats. Av: inget föreslås eller utelämnas, och det som utelämnats kommer tillbaka. |

- **Stäng av slingtecknet** när ditt arbete upprepar ett misslyckat kommando med avsikt, till exempel en lång felsökningssession som kör samma test om och om igen.
- **Stäng av Utelämna verktyg** när din organisation hanterar sessionens verktyg, eller när du hellre inte ändrar dem alls. Mätningen finns kvar.
- **Stäng av Tokendieten** när du inte vill att panelen ska läsa dina utskrifter alls.

## Fördelar och nackdelar

| Vad du vinner | Vad det kan kosta |
|---|---|
| Färre tokens i varje anrop, och i varje subagent, för verktyg som ett projekt aldrig använder | Ett utelämnat verktyg som en senare uppgift hade använt: sessionen nekar anropet tills du återställer det |
| Ett tal för vad sessionen bär, per grupp, från ditt eget arbete | Utskrifterna läses på din dator (namn och antal sparas, aldrig arbetets text) |
| Ett tecken när en agent gång på gång kör in i samma vägg | Ett tecken där du upprepar ett fel med avsikt (stäng av det) |
| Inget modellanrop, inga tokens, inget ändras utan ett tryck | Ett första förslag först efter två veckors historik |

## Panelens sida

<p align="center"><img src="hud-diet.gif" width="440" alt="Tokendieten i Forge HUD: fyra nya förslag på optimeringssidan, sedan dess sida; en server och ett verktyg utelämnas, och verktyget återställs"></p>

- **Optimeringssidans rad:** `Tokendiet   ~2.4k oanvänt per anrop ▸`; medan den mäter en snurra; `▲ 2 nya` i gult för förslag du ännu inte sett, och dess `▸` pulserar när inget annat på sidan gör det.
- **Tokendiet-sidan**, uppifrån:
  - de tre brytarna, var och en med en rad om sig;
  - **Verktyg:** `Oanvänt här` i tokens per anrop, veckans uppskattning, grupperna med verktygen och servrarna ett och ett, varje förslag med `► utelämna   ✕ behåll`, ett behållet med `behålls`, och `► utelämna alla` bredvid en grupp med förslag;
  - **Utelämnade**, med `↺ återställ alla` bredvid och `↺ återställ` under varje;
  - **Mätt på:** sessionerna och dagarna den vilar på, och när den mätte;
  - en not.
- **I trädet:** `↻n` bredvid en agent, och en `▲` bredvid `t` medan nya förslag väntar.
- **`h` på sidan** öppnar dess hjälp, som förklarar varje rad, tecken och knapp.

## Regelbelägg

Kunskapsbasens lärande kan nu ge en regel om ett kommando eller miljön en **detektor**, och kunskapsbasens kontroll räknar hur ofta sådana regler kom upp, höll eller motsades i dina sessioner. En regel som sessionerna nyligen motsagt märks med `▲` på kunskapsbasens sida. Detta är en del av kunskapsbasens verktyg: se [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.sv.md#regelbelägg).

## Säkerhet

Vad Tokendieten aldrig gör:

- **anropar en modell** eller spenderar en token;
- **ändrar något utan ett tryck:** den utelämnar aldrig ett verktyg på egen hand;
- **rör en pågående konversations verktyg**, vilket skulle bryta dess cache;
- **skriver en fil för verktygen**, eller rör dina egna behörighetsregler, eller git;
- **stoppar ett varv eller en agent**, eller skickar ett meddelande till någon;
- **utelämnar arbetsytan, dina egna verktyg eller webben.**

## Kostnad och data

- **Den är gratis.** Den anropar ingen modell.
- **Vad den läser:** Claude Codes utskrifter av projektet du befinner dig i, under `~/.claude/projects/` (eller `CLAUDE_CONFIG_DIR`), bara den nya delen av varje sedan senaste läsningen; sessionens verktygslista och kontextfördelning, båda lokala.
- **Vad den sparar,** i panelens egen lagring på den här datorn (`~/.claude/plugins/store/`): för var och en av de 30 senaste sessionerna namnen på de verktyg, skills och agenttyper den använde och dess anrop per dag; journalen över de senaste 60 dagarna (varje sessions dag, varje verktygs senaste användningsdag); den senaste mätningen; vad du utelämnat, behållit och sett. Aldrig arbetets text.
- **Inget lämnar din dator.**
- **För att ta bort den:** stäng av Tokendieten; det den sparar tas bort med modens lagring.

## Ett exempel

På datorn där den byggdes mätte ett projekt så här vid sin första skarpa körning:

- oanvänt, per anrop: **~15.6k tokens**: 21 inbyggda verktyg (~3.6k), 15 MCP-servrar (~2.1k), 5 MCP-servrars instruktioner (~2.2k), 46 skills (~7.7k);
- veckans kostnad, till cachens läspris, för enbart huvudkonversationen: **minst $13**;
- mätningen läste 362 MB utskrifter på ungefär två sekunder.

Det här är en enda dators siffror, givna som exempel: dina beror på vilka verktyg, MCP-servrar och skills du har installerat och på hur du arbetar. Mätningarna bakom Tokendieten finns i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sv.md#tokendiet).

## Vad den inte gör ännu

- **Att utelämna skills, MCP-instruktioner eller agenttyper:** bara mätta.
- **Ett ljud eller en avisering för slingtecknet**, och ett färdigt meddelande till en fastnad agent: omspelningen av våra egna sessioner hittade för få fastnade varv för att motivera dem, så bara tecknet byggdes.
- **Miljöfakta som lärs av fel** (till exempel ett program som saknas och den form som fungerar): planerat, men för sällsynt i våra egna sessioner för att byggas nu.
- **Ett automatiskt läge** som utelämnar ett verktyg utan ett tryck: inte planerat.
