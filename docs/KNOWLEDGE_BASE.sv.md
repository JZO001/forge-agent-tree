# Kunskapsbas

> **Nytt i 0.2.0.** Fyra skills och en sida i panelen sätter upp, kontrollerar, utökar och optimerar de instruktioner som Claude Code läser in i varje session i ett projekt. De körs bara när du startar dem, eller när du slår på ett av två alternativ som är avstängda som standard. Delarna som ännu inte är byggda finns under [Vad den inte gör ännu](#vad-den-inte-gör-ännu).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: kunskapsbasen, 1 minut 19 sekunder"></a><br>En video på 1:19, berättad på engelska.</p>

Claude Code läser in ett projekts instruktionsfil i varje session. Det är `CLAUDE.md`, tillsammans med varje fil den importerar. Varje allmän subagent och varje workflow-agent läser in den på nytt. En sådan fil tenderar att växa tills det mesta av den handlar om andra uppgifter än den som är aktuell.

En kunskapsbas håller den liten. Den har två delar:
- en **kärna** som varje uppgift behöver;
- **ämnesfiler** som en uppgift läser bara när den behöver dem.

Kärnan innehåller en **karta**, som anger vilka uppgifter som måste läsa varje ämnesfil.

Metoden bakom den, mätningarna och vad de kostade finns i [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.sv.md#optimering-av-kunskapsbasen).

## Innehåll

- [Uppbyggnaden](#uppbyggnaden)
- [Varför kärnan ska vara liten](#varför-kärnan-ska-vara-liten)
- [Kom igång](#kom-igång)
- [Skillsen](#skillsen)
  - [forge-kb-init: sätt upp den](#forge-kb-init-sätt-upp-den)
  - [forge-kb-check: är den i form?](#forge-kb-check-är-den-i-form)
  - [forge-kb-learn: håll den växande](#forge-kb-learn-håll-den-växande)
  - [forge-kb-optimize: dela upp den där det lönar sig, städa den](#forge-kb-optimize-dela-upp-den-där-det-lönar-sig-städa-den)
- [Regelbelägg](#regelbelägg)
- [Policyns två inställningar](#policyns-två-inställningar)
- [Panelens sida](#panelens-sida)
- [Säkerhet](#säkerhet)
- [Krav](#krav)
- [Kostnad och data](#kostnad-och-data)
- [Vad den inte gör ännu](#vad-den-inte-gör-ännu)

## Uppbyggnaden

```text
CLAUDE.md          imports AGENTS.md, nothing else
AGENTS.md          the core, loaded into every session:
                     what the project is; the map of topic files and their triggers;
                     "Always", one-line rules every task keeps; the rules for keeping
                     the knowledge base and for learning; the way of working; what
                     will not be built; a minimal project map
AI/
  README.md        the policy: what is worth writing down, where it goes, the form
                   of an entry, the learning mode and the size limits
  <topic>.md       one topic a file, read when a task matches its trigger
  .kb/             the tools' working folder: backups, reports, state, the learning log
```

- **Kärnan är `AGENTS.md`**, och `CLAUDE.md` importerar den bara, eftersom andra kodningsverktyg också läser `AGENTS.md`.
- **Kartan är det som får det att fungera.** Varje rad anger en ämnesfil och de uppgifter som måste läsa den först, till exempel "rör betalflödet, eller en återbetalning". Ange uppgifterna och ämnet, inte bara filerna: i våra tester utlöstes inte en trigger som bara angav filer för en uppgift som handlade om dess ämne.
- **"Always"** innehåller några enradiga regler som varje uppgift måste följa, var och en med en hänvisning till filen med detaljerna. En regel som är dyr att bryta och som går tvärs över ämnen hör hemma här. En sådan rad fungerade även när ämnesfilen inte öppnades.
- **Dela den.** Committa `CLAUDE.md`, `AGENTS.md` och `AI/`, så att alla som arbetar med projektet får samma instruktioner. Bara `AI/.kb/` hålls utanför versionshanteringen. Det är vad init sätter upp, om du inte ber om något annat.

## Varför kärnan ska vara liten

- **Varje rad i kärnan betalas om och om igen.**
  - När en session eller en agent startar, eller promptcachen har löpt ut, skrivs kärnan till cachen. Claude Code använder cachens livslängd på en timme, och att skriva till den kostar dubbelt inmatningspriset.
  - Vid varje annat anrop läses kärnan från cachen till en liten bråkdel av inmatningspriset.
- **Vinsten är störst där många sammanhang startar kalla:** subagenter, workflow-agenter, headless-körningar, en cache som har löpt ut. I en lång konversation läses kärnan från cachen, vilket är billigt, så besparingen där är liten. Varje session vinner ändå utrymme i sin kontext.
- **Att läsa ämnesfiler kostar också.** En ämnesfil som en uppgift läser stannar kvar i dess kontext, och läsningen kan ta extra varv. En uppdelning lönar sig bara när triggerna är precisa. Om varje uppgift läser varje ämnesfil sparas ingenting.
- **Inga löften.**
  - Vi lovar inte bättre svar.
  - På en prenumeration kan vi inte säga hur mycket långsammare användningsgränserna tar slut.

## Kom igång

1. **Installera modden** (se [README](README.sv.md#installera)). Skillsen följer med.
2. **Öppna sidan.** Öppna panelen i projektets mapp och tryck `t` (optimeringssidan). Tills kunskapsbasen är uppsatt säger dess rad `inte uppsatt · ← börja här ▸`. Tryck på den.
   - Eller skriv `/forge-agent-tree:forge-kb-init`: Claude Code listar skillsen under pluginets namn.
3. **Följ blocket `Kom igång`.** Det numrerar stegen och markerar det som ska tas: steget pulserar, och en ledtråd bredvid det säger det (`← börja här`). Kontroll, Lärande och Optimera öppnas när Init har skrivit ramen: en kärna med en policy. En kärna utan inlärningsregeln räknas också; sidan säger då att Claude lär sig bara på begäran.
4. **Tryck `► Init`.**
   - Den undersöker projektet och ställer några frågor i ett enda meddelande. Varje fråga kan hoppas över, och "standardvärdena" är också ett svar.
   - Sedan föreslår den filerna: deras träd, varje fils syfte och trigger, och ett utkast till kärnan. Den skriver ännu inget.
5. **Godkänn den.** Läs förslaget och tryck sedan `► skriv` (den pulserar, `← när Claude har föreslagit`), eller kör skillen igen med `write`.
   - `► skriv` visas så snart init-varvet är slut, även efter dess frågor: sidan kan inte skilja frågor från ett förslag. Tryck den när Claude har föreslagit filerna.
   - Om ett `write` inte skrev något kommer `► skriv` tillbaka en gång, ifall Claude föreslog i stället. Ett andra `write` som inte skriver något betyder att det inte fanns något att skriva, och då kommer den inte tillbaka.
   - Varför ett andra tryck: en skills behörigheter gäller bara under det varv den startades i.
   - Ett vanligt "ja" fungerar också, men då ber Claude Code dig om tillstånd före varje skrivning.
6. **Därefter** visas hela sidan:
   - `► snabb` pulserar, med `← nästa: ett första omdöme`, fram till den första kontrollen. Den kontrollerar kunskapsbasen och ger ett omdöme;
   - lärandet håller den aktuell (se [nedan](#forge-kb-learn-håll-den-växande)).

## Skillsen

Varje skill körs som ett vanligt varv i din session, på dess modell, som om du hade skrivit den. Panelens knappar skriver den åt dig. Medan Claude är upptagen köar Claude Code körningen tills varvet är slut.

### forge-kb-init: sätt upp den

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Det en kunskapsbas tillför är inte en sammanfattning av koden: koden beskriver sig själv, och en kopia glider isär från den. Init skriver tre saker:
1. **Ramen:**
   - kärnan med dess karta, reglerna för att hålla den och regeln för lärande;
   - en `CLAUDE.md` som bara importerar kärnan;
   - policyn;
   - ämnesfiler för projektets områden.
2. **Det som bara människor vet:** vad projektet är till för, besluten och varför, och vad man inte ska göra. Det kommer från dina svar, aldrig från gissningar.
3. **En minimal projektkarta:** bara det som är långsamt att ta reda på. Det vill säga hur man bygger, testar och kör projektet, dess ingångspunkter och en kort tabell över de översta mapparna.

**Stegen:**
1. **En genomgång.** Den läser vad Claude Code läser in, ämnesfilerna, policyn, andra verktygs instruktionsfiler, manifesten, CI, dokumenten och mapparna, och historikens storlek och ålder.
2. **En intervju**, där varje fråga kan hoppas över:
   - vad projektet är till för, och för vem;
   - språket att prata med dig på (som standard det du skriver på), och kunskapsbasens språk (som standard engelska);
   - besluten hittills, vad som inte får göras och vad som inte ska byggas;
   - arbetssättet;
   - konventioner som koden inte visar;
   - om kunskapsbasen ska hållas utanför versionshanteringen (som standard nej);
   - lärandeläget (som standard skriver den själv).
3. **Ett förslag**, och ett stopp tills du godkänner det.
4. **Skrivningen**: först en säkerhetskopia, sedan filerna, sedan vakten (se [Säkerhet](#säkerhet)).

**I ett projekt som redan har instruktioner:**
- **Den skriver aldrig över.** Det den lägger till hamnar bredvid den befintliga texten, och vakten kontrollerar att varje rad som fanns där fortfarande finns. En rad kan också ha flyttat till en annan fil.
- **En `CLAUDE.md` med innehåll** får sin text flyttad ord för ord till `AGENTS.md` och blir importen.
- **En befintlig `AGENTS.md` eller policy blir kvar.** Bara de delar av ramen som de saknar föreslås, i deras egen röst.
- **Andra verktygs instruktionsfiler** (Copilot, Cursor, Gemini) läses: deras projektregler föreslås för kärnan, med sin källa. Ingen av dem tas bort.
- **Den delar inte upp och städar inte.** Den föreslår kontrollen, som säger om någondera behövs.

**På ett annat språk** skrivs varje fil på det språket, med ett undantag: policyns rad med storleksgränser förblir på engelska, eftersom verktygen läser den.

### forge-kb-check: är den i form?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Den kontrollerar kärnan och ämnesfilerna och ger ett omdöme.

**Vad den kontrollerar:**
- **Räknas av ett skript,** exakt och gratis:
  - storlekarna, mot projektets storleksgränser;
  - upprepningar, ord för ord;
  - döda hänvisningar till filer och sökvägar som inte finns, och till ett avsnitt enbart med dess rubrik (`see "Sounds"`) när det avsnittet står i en annan fil, så som en uppdelning lämnar dem;
  - om `AI/.kb/` är ignorerad av versionshanteringen;
  - vad som ändrats sedan kunskapsbasen registrerades, till exempel ett nytt avsnitt tillagt i slutet av kärnan.
- **Bedöms av modellen:**
  - upprepningar med andra ord;
  - inaktuell text;
  - motsägelser;
  - vilka delar av kärnan som hör till bara ett ämne: den andel av kärnan som kunde delas upp.
- **Med `thorough`** kontrollerar den dessutom upp till 10 påståenden mot koden.

**Den läser bara.** Den skriver sin rapport och inget annat, under `AI/.kb/`: `check-<time>.md` med en `.json` bredvid, och `check-latest.json` för panelen.

**Omdömena:**

| Omdöme | När | Vad du gör |
|---|---|---|
| ▲ **Dela upp den** | Kärnan är över sin storleksgräns, och hälften av den eller mer kunde delas upp. Detta omdöme kommer före de andra. | Kör [optimeraren](#forge-kb-optimize-dela-upp-den-där-det-lönar-sig-städa-den): den uppskattar balansen först och flyttar text ord för ord bara där det lönar sig. |
| ▲ **Dela upp den ytterligare** | Samma, där ämnesfiler redan finns. | Samma. |
| ✓ **Låt den vara** | Kärnan är inom sin storleksgräns, med högst 5 fynd om upprepning eller inaktuell text, och inget fel. | Ingenting. Rapporten listar fynden, om du vill rätta dem. |
| ✓ **Låt den vara, över gränsen** | Samma, men kärnan är över sin gräns. | Höj kärnans storleksgräns till det värde rapporten föreslår: kärnans storlek plus en tiondel, avrundat uppåt till 5 KB. Använd sidans rad `Kärnans storleksgräns`, eller redigera policyns rad. |
| ▲ **Städa den för hand** | Fler än 5 fynd, eller ett fel, men högst 10 sammanlagt. | Rätta de listade fynden (vart och ett kommer med `file:line`), eller be Claude rätta dem. |
| ▲ **Städa den** | Fler än 10 sammanlagt. | Kör optimeraren med `tidy`: den föreslår en ändring för varje fynd och tillämpar dem du behåller. |

- **Ett fel räknas oavsett storlek:** en död hänvisning, en motsägelse eller ett påstående som koden motsäger.
- **De fyra sista omdömena gäller** när kärnan är inom sin storleksgräns, eller över den med mindre än hälften som kunde delas upp.
- **Tröskelvärdena** (5, 10 och en hälft) är bedömningsvärden. De sattes på en handfull projekt och är desamma för varje projekt.

**Vad den lämnar utanför omdömet** (nytt i 0.2.1):
- **Rubriker och en uppdelad fils inledningsrad** räknas inte som upprepningar: en uppdelning lämnar avsiktligt ett flyttat avsnitts rubrik kvar på dess gamla plats.
- **Ett fynd som behålls avsiktligt:** ett fynd som optimerarens städning behöll som det är, med sitt skäl, registreras i `AI/.kb/kept.json`. Rapporten listar det under "Kept on purpose", och omdömet lämnar det utanför tills dess text ändras. Därmed blir omdömet stabilt efter en enda städning.
- **En hänvisning via ett flyttat avsnitts gamla plats** leder fortfarande dit, genom pekaren som lämnats på dess plats. Rapporten listar den för städningen, som kan peka den mot den nya filen.
- **Ämnesfiler över sin storleksgräns** listas med steget som delar upp dem (optimerarens `plan`). En fil som en plan behöll hel listas separat, med sitt skäl.

**Den uppskattade besparingen.** Rapporten uppskattar också vad en uppdelning hade sparat. Den spelar upp projektets registrerade interaktiva arbete från Claude Codes lokala utskrifter (transcripts), som om den del av kärnan som kunde delas upp redan hade legat i ämnesfiler.
- Det är en prognos, inte en mätning, och omdömet beror inte på den.
- Ett projekt utan historik får vinsten per händelse (ett cachat anrop, en kallstart, en ny agent) och en exempeldag, märkta som sådana.

**Läsningar av ämnesfiler.** Där ämnesfiler finns räknar rapporten också, från samma lokala utskrifter, i hur många av de nyaste interaktiva sessionerna (upp till 30) varje ämnesfil lästes. En fil som lästes i minst hälften av dem, när det finns 10 sessioner, nämns: den kan höra hemma i kärnan. Det är en mätning, den bara listas, och omdömet beror inte på den. Bara huvudtrådens läsningar räknas, inte en subagents.

**Två sätt att räkna:**
- **`script`** (standard): Node räknar. Det är exakt och använder färre tokens.
- **`model`**: modellen räknar själv, utan att Node behövs. Det kostar fler tokens och är mindre exakt.
- Där Node saknas säger skillen det och erbjuder modellläget. Den byter aldrig av sig själv.

### forge-kb-learn: håll den växande

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Ribban.** En post kommer med bara om en framtida session inte kunde ta reda på den ur koden på fem minuter, och den skulle spara den sessionen timmar. Exempel är en mätning, en vägg man gick in i, ett alternativ som förkastades (och varför) eller en fälla. "Inget värt att spara" är ett giltigt och vanligt svar.

**Lärande sker på två sätt:**
1. **I slutet av en uppgift, enligt kärnans lärandergel**, som init skriver. Claude frågar sig själv om uppgiften lärde ut något som klarar ribban. Om den gjorde det skriver Claude det där det hör hemma, med sitt belägg, loggar det och avslutar sitt svar med en rad som säger vad den skrev. I läget föreslår först listar den kandidaterna i stället. Om inget klarar ribban säger den ingenting. Detta behöver ingen separat körning.
2. **Skillen, för en medveten skörd:**
   - av den här sessionen sedan dess senaste skörd, fram till den senaste komprimeringen (det som kom efter finns ännu i Claudes kontext);
   - eller av en tidigare session i projektet (`session <id>`).

**Så fungerar skillen:**
- **Den läser en sammanfattning av sessionens utskrift:** båda sidors ord, en rad för varje verktygsanrop, de första raderna av ett fel och subagenternas svar. Den lämnar ut tänkandet och verktygens resultat. En lång session läses i delar.
- **Den rättar innan den lägger till.** Det som arbetet visade vara fel eller föråldrat kommer först, varje rättelse som en egen post.
- **Den dirigerar varje kandidat:**
  - kärnan, bara för det som formar varje uppgift;
  - en ämnesfil, där läsaren kommer att vara när hen behöver det;
  - en kodkommentar;
  - assistentens personliga minne, för hur en person helst arbetar. Den listar bara dessa, den skriver dem inte;
  - eller ingenstans.

**De två lägena,** inställda i policyn:
- **Skriver själv** (standard): den skriver posterna och loggar var och en i `AI/.kb/learn-log.md`, den nyaste först. En rättelse behåller den gamla texten i loggen.
- **Föreslår först:** den listar kandidaterna, numrerade, med deras belägg, och stannar. `► skriv`, eller skillen med `write 1 3`, skriver de du behåller.
- **`propose`** listar alltid först, oavsett läge.

**Den bevakar det den skrev** (nytt i 0.2.0):
- **En detektor för en regel om ett kommando eller miljön** (ett program som saknas, en form eller flagga som ett kommando behöver, en sökväg, en version), aldrig för ett designbeslut. Se [Regelbelägg](#regelbelägg).
- **Den lägger aldrig tillbaka det du tagit bort.** När en post som loggen säger att den lagt till har försvunnit ur kunskapsbasen, och optimeraren inte flyttade eller skrev om den, tar lärandet det som borttaget av dig och lägger inte till den igen.

**Vad den aldrig gör:**
- **Den tar aldrig bort eller vänder en persons beslut**, till exempel en regel du satt eller en "won't do". Den listar beslutet åt dig i stället.
- **Den committar aldrig.**

### forge-kb-optimize: dela upp den där det lönar sig, städa den

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Den gör två saker, och skriver bara efter ditt godkännande:
1. **Dela upp:** den flyttar det som bara vissa uppgifter behöver ut ur kärnan till ämnesfiler, ord för ord, där balansen lönar sig. Den delar också upp ämnesfilerna som är över sin storleksgräns.
2. **Städa:** den rättar det kontrollen hittade (upprepningar, inaktuell text, döda hänvisningar) eller, på begäran, går igenom varje rad.

**Varför den uppskattar först.** Att flytta text ut ur kärnan sparar dess tokens vid varje anrop i en session som inte läser den. En session som läser den betalar tillbaka filens tokens, och varje läsning tar extra varv, där vart och ett läser om hela kontexten. I våra tester sparade en uppdelning 20% i ett projekt och kostade 15% mer i ett annat: där lämnade lite kärnan, och de flesta uppgifter läste de nya filerna tillbaka en i taget. Därför uppskattar optimeraren balansen innan den föreslår något, och föreslår ingenting när det inte lönar sig.

**`plan`** (standard) läser bara:
1. **Ett urval av projektets egna uppgifter:** de 30 nyaste förfrågningarna ur Claude Codes lokala utskrifter av projektet (en sessions första riktiga förfrågan, och varje en efter `/clear` eller en lång paus). Med färre än 10 skriver modellen själv 15 typiska uppgifter, och rapporten säger det.
2. **Modellens genomgång:** ett mål för varje block i kärnan (stanna, en ny ämnesfil, en befintlig), varje ny fils namn och trigger, och för varje uppgift i urvalet de filer den skulle läsa. En uppgift vars text inte säger vad den handlar om (ett godkännande, ett "fortsätt") markeras som oklar och lämnas utanför.
3. **Reglerna, av ett skript:**
   - en fil som hälften av uppgifterna eller fler skulle läsa stannar i kärnan;
   - två filer som läses tillsammans av minst 70% av de uppgifter som läser någondera, där en av dem är under 3 KB, blir en;
   - en fil under 2 KB går ihop med den fil den oftast läses med, eller stannar i kärnan;
   - varje ny fils rad i kartan räknas också: den läses in i varje session.
4. **Balansen:** för varje ny fil, dess tokens vid varje anrop i en session som inte läser den, mot 4 extra varv av sessionens kontext där den läses. Sessionens längd och kontext är projektets egna medianer, ur dess utskrifter; med färre än 3 registrerade sessioner används standardvärden (40 anrop, en kontext på 80k tokens), och rapporten säger det. 4 varv per läsning kalibrerades på uppmätta körningar i två projekt. Där ämnesfiler redan finns och tillräckligt många sessioner är registrerade används deras uppmätta läsandelar.
5. **Omdömet:** "dela upp den" när nettobesparingen når 10% av vad kärnan kostar en session; annars "behåll den som den är", och, där kärnan är över sin storleksgräns, rådet att höja gränsen.

Rapporten (`AI/.kb/optimize-<time>.md`) anger kärnan före och efter, de nya filerna med sina triggers och andelar, vad som stannar i kärnan och varför, och balansen. Den visar ingen uppgifts text, bara antal och andelar.

**Ämnesfiler över sin storleksgräns** (nytt i 0.2.1). `plan` tar också varje ämnesfil som är över sin storleksgräns, om inte en plan behöll den hel:
- **Modellen arbetar utifrån filens disposition:** dess avsnitt, och ett avsnitt över gränsen som dess inledande del och dess underavsnitt. Den läser en del bara där en rubrik inte säger tillräckligt, aldrig hela filen.
- **En nivå, inget träd.** En ny fil står bredvid sin förälder, och kärnans karta nämner den i förälderns rad, med när den ska läsas: "Before a dialog read `AI/FRONTEND_DIALOGS.md` as well." Ett flyttat avsnitts rubrik står kvar på sin gamla plats, med "Moved word for word to `FRONTEND_DIALOGS.md` on …" under sig, så att gamla hänvisningar fortfarande leder dit.
- **Storleksgränsen avgör vad som föreslås; uppskattningen informerar bara.** Varje punkt anger vad uppdelningen skulle spara eller kosta i tokens per session, räknat till priset för cacheläsning. En ämnesfil betalas bara när en uppgift läser den, så på en stor kunskapsbas sparar en uppdelning ofta lite, och rapporten säger det: "proposed for the size limit".
- **Kärnans utrymme.** Varje ny fil lägger till en mening i kärnans karta, vid varje anrop. Modellen får veta hur mycket utrymme kärnan har kvar, och föredrar några få breda filer framför många smala. Rapporten anger kärnans storlek med varje punkt: "The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB".
- **Behålls hel:** en fil som inte går att dela (ett avsnitt utan underavsnitt, eller ett arkiv som ingen uppgift läser) behålls hel, med sitt skäl. En uppdelning som skulle lämna en fil över gränsen delar antingen vidare eller säger varför den filen förblir hel. En uppdelning som du lämnar utanför numren behålls också hel, som du bestämt. Var och en registreras i `AI/.kb/kept.json` och föreslås inte igen förrän den vuxit med en tiondel. För att planera en igen, nämn den: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Rapporterna skriver ut det kommandot bredvid varje fil som behålls hel.

**`write`** är godkännandet: kör skillen igen med `write`, eller tryck `► skriv`. För att behålla bara några punkter, ange deras nummer: `write 2,4` eller `write 1-5`. Allt som inte är ett nummer eller ett intervall avvisas, och ingenting skrivs. Ett skript gör jobbet, utan modell:
- först en säkerhetskopia;
- blocken flyttas ord för ord, under de rubriker de stod under; varje ny fil öppnar med sin titel och en rad som säger när den ska läsas; kartan får en rad per fil, med bara filen och dess trigger;
- varje fil behåller sina radslut;
- **radkontrollen:** varje rad i den gamla kärnan måste finnas i de nya filerna ord för ord. Vid en miss, eller ett fel i vakten, ångras skrivningen och säkerhetskopian återställs;
- den skriver ingenting om kunskapsbasen ändrats sedan planen;
- efter en ämnesfils uppdelning listar den hänvisningarna som når ett flyttat avsnitt via dess gamla plats (nästa städning erbjuder att peka dem mot den nya filen), och filerna utanför kunskapsbasen som nämner en uppdelad fil, till exempel ett kommando eller en agent, att kontrollera för hand.

**`tidy`** utgår från den senaste kontrollens fynd. Om kontrollen är äldre än kunskapsbasens senaste ändring ber den om en kontroll först.
- Modellen föreslår en ändring för varje fynd: den exakta gamla texten, den nya texten, slaget och varför.
- **Den** hittar aldrig på en regel, försvagar ett måste eller tar bort en persons beslut eller en "won't do"-rad. Ett designbeslut står kvar även där koden genomför det. En motsägelse listas åt dig, aldrig avgjord. Där en av dess sidor är policyns rad för lärande avgör sidans rad `Lärande` den med ett tryck.
- **Den kan behålla ett fynd som det är,** med sitt skäl: till exempel två poster av samma form som registrerar olika saker. `tidy write` registrerar det, och kontrollen lämnar det utanför tills dess text ändras.
- Du får en numrerad lista. `tidy write`, med de nummer som ska behållas (inga: alla), eller `► skriv`, tillämpar dem: en säkerhetskopia, varje ändring bara där dess gamla text förekommer exakt en gång, loggens omspelning (ändringarna tillämpade på den gamla texten måste ge den nya texten exakt), vakten och en ändringslogg (`AI/.kb/changes-<time>.md`).

**`tidy full`** är den noggranna genomgången av varje rad i varje fil, bara på begäran: en subagent per fil, med samma regler, och en kontroll till, att varje gammal rad antingen behålls eller redovisas av en ändring.
- **När det lönar sig:** bara efter en stor ombyggnad, till exempel många sammanslagna dokument, ett gammalt projekts första städning eller en stor uppdelning. På en kunskapsbas som sköts för hand ger den lite: i vår mätning gjorde den en 0.6% mindre, och dess värde var några rättelser, varav en ett riktigt fel som kontrollen inte hade sett.
- **Vad det kostar:** ungefär $3–6 för en kunskapsbas på 115 KB, mer för en större. Över 200 KB stannar den först med sin uppskattning, och `tidy full go` (eller `► kör` på sidan) kör den.
- **Vad du ska se upp med:** läs den numrerade listan innan du godkänner den. Den skriver om text, och motsägelserna är dina att avgöra.

**Vad den inte gör:** den bygger inget träd (varje ämnesfil står kvar en nivå under kärnans karta), committar inte och körs inte av sig själv: inget alternativ startar den. Hela genomgången skriver bara om: den delar inte upp något.

## Regelbelägg

En regel om ett kommando eller miljön kan kontrolleras mot vad dina sessioner gör. Lärandet ger en sådan regel en **detektor**, och kontrollen räknar, i dina sessioner, hur ofta regeln kom upp, höll eller motsades.

- **En detektor** anger sin regel (filen, och regelns första ord som de står där) och tre mönster:
  - `scope`, på kommandona: när regeln spelar roll (`pytest`);
  - `confirm`, på ett sådant kommando och dess utdata: regeln höll (`python -m pytest` och dess tester gick igenom);
  - `contradict`, valfritt: regeln höll inte, till exempel fungerade det sätt den varnar mot. Felet som lärde ut regeln bekräftar den, så det är aldrig contradict.
- **Den tas bara på belägg.** Lärandets skript behåller en detektor bara där dess `confirm` höll i minst två av projektets nyaste sessioner, och anger själv de sessionerna. Ett mönster måste kompilera, vara under 200 tecken och sakna en upprepad grupp med en upprepning inuti (som kunde gå i evighet). En detektor som misslyckas med dessa utelämnas, och regeln står kvar som den är skriven.
- **Väl tagen är den fast.** Senare får bara dess `contradict` ändras: en rättelse kan bara ta en regel ur beläggen, aldrig hitta på den. En ny detektor behöver ett nytt id.
- **Kontrollen räknar den**, med skriptet, över de 30 nyaste interaktiva sessionerna: ett avsnitt **Rule evidence** i dess rapport, en tabell över reglerna med i hur många sessioner var och en kom upp, höll och motsades, och de regler som aldrig kom upp. En regel som motsagts senare än den senast höll är ett fynd, från 10 sessioner: den kan vara föråldrad. Omdömet beror inte på den.
- **Panelen** visar det under `Senaste kontroll`: `regler  12 bevakade · ▲ 1 motsagd`.
- **Detektorerna är lokala,** i `AI/.kb/detectors.json`, bredvid de andra verktygens tillstånd. Kontrollens modellläge (utan Node) räknar inga.

## Policyns två inställningar

Policyn (`AI/README.md`) tillhör projektet. Den anger:
- vad som är värt att skriva ned, och vart det går;
- vilken form en post har: regeln eller faktumet, varför och hur vi vet det (uppmätt, läst eller härlett);
- att rätta innan man lägger till;
- hur man skriver.

Två av dess rader är inställningar som verktygen läser:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Lärandeläget** är `skriver själv` eller `föreslår först`.
- **Storleksgränserna:**
  - **Standardvärdena är 15 KB för kärnan och 25 KB för en ämnesfil.** De är bedömningsvärden, inte mätningar.
  - **Ett välorganiserat stort projekt kan behöva en större kärna för gott.** Kontrollen säger då "låt den vara, över gränsen" och föreslår ett nytt värde.
  - **Utan raden gäller standardvärdena.** `► Init` lägger till raden bredvid den befintliga texten.
- **Att ändra dem:**
  - Sidan ändrar vilken inställning som helst med ett tryck och säkerhetskopierar policyn först.
  - Storleksgränserna ändras i steg om 5 KB, inom 5–100 KB för kärnan och 10–100 KB för en ämnesfil.
  - Eller redigera raden för hand.
- **Båda raderna känns bara igen på engelska, som skrivet ovan.** I en kunskapsbas skriven på ett annat språk förblir dessa två rader på engelska.

## Panelens sida

`t` öppnar optimeringssidan, en rad för varje sätt att använda färre tokens. Dess rad `Kunskapsbas` öppnar den här sidan. `h` visar sidans egen hjälp.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Kunskapsbassidan i Forge HUD: en snabb kontroll väntar på varvet, körs och ändrar omdömet från städa den för hand till låt den vara"></p>

| Rad | Vad den visar |
|---|---|
| `Alltid inläst` | Kärnans filer, deras storlek och en uppskattning av deras tokens. Under den, `▲ över storleksgränsen på 15 KB` när kärnan är över sin gräns. |
| `Ämnesfiler` | Hur många det finns, var, och deras storlek. `▲ 1 över 25 KB` när en fil är över sin gräns; en fil som en plan behöll hel räknas inte förrän den vuxit med en tiondel. |
| `Senaste kontroll` | Omdömet med sitt tecken, och när den kördes. Under den, den uppskattade besparingen, `av sig själv · ≈$0.31` när modden startade kontrollen själv, och [regelbeläggen](#regelbelägg) (`regler  12 bevakade · ▲ 1 motsagd`) där lärandet skrivit detektorer. En motsägelse står under den som `▲ 1 motsägelse · du avgör`; där en sida är policyns rad för lärande säger en rad att raden `Lärande` avgör den med ett tryck. Så länge en motsägelse står kvar markeras omdömet aldrig som klart. |
| `Ändrat sedan` | Filerna som redigerats sedan kunskapsbasen registrerades, och de nya (`+AI/x.md`). `▲ ett nytt avsnitt i slutet: …` när kärnan vuxit i sitt slut, vilket inte är där ny kunskap ska hamna. |
| `Kontroll  ► snabb  ► grundlig` | Kör kontrollen. |
| `Lärande  ► nu  ► föreslå` | Kör lärandet. `► nu` skriver eller listar, som projektets läge säger. Under den finns lärandeloggens sista post (`senast: ✓ 3 poster`, eller `senast: inget sparat`). |
| `► Init` | Kör init. Bredvid den, `✓ ramen är komplett`, eller vad ramen saknar (`saknas: policyn, …`). En kärna utan inlärningsregeln säger det i blått under den: Claude lär sig då bara på begäran, och `► Init` lägger till regeln. |
| `► skriv` | Visas när `► Init` eller `► föreslå` har körts klart i den här sessionen, och godkänner det den föreslog. |
| `Optimera  ► plan  ► städa  ► allt` | Kör optimeraren: en plan som delar upp kärnan och ämnesfilerna över sin gräns, en städning utifrån den senaste kontrollen, eller hela genomgången, som bara skriver om. Under den, hela genomgångens uppskattning utifrån kunskapsbasens storlek, och det senaste steget (`senast: ▲ plan: dela · 89.5 KB → 10.3 KB · ≈ +50%`, `senast: ▲ plan: dela 5 ämnesfiler · 7 nya`, `senast: ✓ skrivna ändringar: 2`, `senast: ▲ 31 behålls som de är, att godkänna`, `senast: inget att rätta · 1 motsägelse avgör du`). Dess knappar väntar på en första kontroll. |
| `► skriv`, `► kör` (Optimera) | Godkännandet som optimerarens senaste steg väntar på: `► skriv` efter en plan som säger dela, en lista med ändringar eller fynd som behålls som de är; `► kör` för den hela genomgång som stannade vid sin uppskattning. Den pulserar. |
| `Lärande  ● skriver själv  ○ föreslår först` | Lärandeläget. Ett tryck ändrar policyns rad. Visas när projektet har en policy. |
| `Kärnans storleksgräns  − 15 KB +` | Kärnans storleksgräns. Ett tryck ändrar policyns rad. Dämpad, och ingen knapp, medan policyn saknar en sådan rad. |
| `Ämnesfilens storleksgräns  − 25 KB +` | Samma, för en ämnesfil. |

- **Att trycka på en skills knapp:**
  - Medan Claude arbetar visar raden `‖ i kö`.
  - När körningen startar visar raden en snurra tills dess resultat syns.
- **Tecknen:**
  - det som kan tryckas på är cyan;
  - `●` markerar värdet som används, och `○` ett annat värde;
  - `▲` betyder att något behöver ses över.
- **Under varje skill** säger en rad vad den gör med filerna: `läser bara: …` (Kontroll), `skriver i AGENTS.md eller AI/; ► föreslå frågar först` (Lärande), `delar filer över gränsen, eller städar; ► skriv` och `► allt skriver bara om · ≈ $… · lönar sig sällan` (Optimera), `föreslår, skriver efter ► skriv; skriver aldrig över` (Init).
- **Vad som pulserar**, en i taget: optimerarens `► skriv` eller `► kör` medan dess senaste steg väntar på dig; annars `► plan` vid ett omdöme "dela upp den", `► städa` vid "städa den" (om inte bara motsägelser återstår, som bara du kan avgöra), sedan `► plan` där en ämnesfil är över sin storleksgräns. När optimeraren har svarat på kontrollen vilar den till nästa kontroll. Medan Claudes varv pågår pulserar ingenting: ett tryck skulle bara vänta i kö. `► allt` pulserar aldrig: det lönar sig sällan.
- **Tills kunskapsbasen är uppsatt** (en kärna med en policy) står ett block `Kom igång` i skillsens ställe:
  - numrerade steg: `► Init`, sedan Kontroll, Lärande och Optimera, dämpade och märkta `efter Init`, utan knapp tills init har skrivit ramen;
  - steget som ska tas pulserar, och en ledtråd i ord bredvid det säger det: `← börja här` bredvid `► Init`, sedan `← när Claude har föreslagit` bredvid `► skriv`;
  - under `► Init`, vad ramen saknar (`saknas: …`); ett projekt helt utan kunskapsbas säger "Inget läses in i varje session än." ovanför blocket;
  - lärandeläget och storleksgränserna visas när init har skrivit policyn.
  - Skrivna för hand körs varje skill ändå: blocket vägleder bara.
  - När ramen är uppsatt visas hela sidan, och `► snabb` pulserar med `← nästa: ett första omdöme` fram till den första kontrollen.
  - Med alternativet Rörelse av pulserar ingenting; ledtrådarna står kvar.

**Dess alternativ** står längst ned på sidan. De finns också i `/config`, som "Knowledge base: …".

| Alternativ | Standard | |
|---|---|---|
| Kontroll med | `skript` | Hur kontrollen räknar när en knapp startar den: `skript` (Node; exakt, färre tokens) eller `modell` (inget Node; fler tokens, mindre exakt). `av` visar inga aktuella siffror på sidan, bara den senaste rapportens, och kör ingen automatik. |
| Automatik | på | Räknar sidans siffror på nytt en gång när en session startar, efter ett varv som redigerade en kunskapsbasfil, och på sin timer. Problem sätter en gul `▲` bredvid `t`. Den läser bara filer och kostar inga tokens. |
| Timer | 10 minuter | Med automatiken på räknar den också var så många minuter (0, 5, 10 eller 30), så att en ändring gjord i en annan editor också syns. |
| Autokontroll | av | Med automatiken på startar modden `► snabb` själv när den hittar nya problem. Den gör det en gång för varje tillstånd hos kunskapsbasen, när Claude är inaktiv. **Den kostar tokens**: ungefär $0.2–0.6 på Claude Opus 5.5 till API-priser. |
| Autolärande | av | Efter att konversationen komprimerats startar modden lärandet i slutet av varvet, en gång per komprimering. **Den kostar tokens.** Medan den är av säger en `▲` efter en komprimering att lärandet kan vara värt att köra. |

## Säkerhet

- **En säkerhetskopia före varje skrivning.** Init, lärandet, optimeraren och sidans två inställningar säkerhetskopierar först de filer de ska ändra, till `AI/.kb/backup-<time>/`. Instruktionsfiler är ofta ocommittade eller ignorerade, så man kan inte lita på att git för tillbaka dem. En körning som inte ändrade något tar bort sin säkerhetskopia.
- **En vakt efter varje skrivning.** Init och lärandet jämför filernas rader före och efter.
  - **För init är dessa fel:**
    - en rad som tagits bort eller ersatts (en rad som flyttats till en annan fil är i sin ordning);
    - en platshållare som lämnats kvar i texten;
    - en ämnesfil som saknas i kartan;
    - en ram där en del saknas.
  - **För lärandet är dessa fel:**
    - ett persons beslut som tagits bort;
    - en ämnesfil utan rad i kartan.
  - **En rättelse är tillåten**, och listas för loggen.
  - **Optimerarens uppdelning** hålls som init (en rad får flyttas, aldrig försvinna), och dess städning som lärandet. Vid ett fel ångrar den skrivningen själv.
  - **Vad som händer vid ett fel:** skillen rättar det ur säkerhetskopian och kör vakten igen.
- **Smala behörigheter.** Varje skill får bara skriva dessa filer:
  - kontrollen: `AI/.kb/`;
  - init och lärandet: `CLAUDE.md`, `AGENTS.md` och `AI/`;
  - och init dessutom `.gitignore`;
  - optimeraren: `AI/.kb/` (dess svar); dess skript ändrar kunskapsbasen bara i ett `write`-steg som du bett om.
  - Allt annat är inte förgodkänt: Claude Codes vanliga behörighetsregler gäller för det.
- **Sidan skriver en fil:** policyns två rader, vid ett tryck, efter en säkerhetskopia.
- **Aldrig:** en commit, en push, en ändring av koden eller en körning av en build eller ett test.

## Krav

- **Claude Code 2.1.328 eller nyare**, med modden installerad.
- **Node.js 22.18 eller nyare** för skillsens skript, som kör TypeScript direkt. Utan det:
  - erbjuder kontrollen sitt modellläge;
  - går init och lärandet vidare utan skriptet. De säkerhetskopierar fortfarande varje fil först, men det finns ingen vakt och inget registrerat tillstånd, och de säger det.
- Skillsen är vanliga agent-skills. GitHub Copilot CLI läste in dem i ett test, men bara Claude Code stöds.

## Kostnad och data

- **En körning är ett vanligt varv i din session, på dess modell.** Den kostar tokens till API-priser, eller räknas mot din plans användningsgränser på en prenumeration.
- **Vad körningar kostade i våra tester.** Det här är uppmätta exempel, inga löften: november 2026, Claude Opus 5.5, API-priser, en handfull projekt.
  - en init: $0.6–1.0;
  - ett lärande: $0.25–0.8;
  - en snabb kontroll: $0.2–0.6;
  - en optimerares plan: $0.6–0.75; en städning: ungefär $0.25; ett `write`-steg: $0.15–0.45 (varvet; själva flytten är ett skript);
  - en hel genomgång: ungefär $3–6 för 115 KB.
- **Automatiken och dess timer läser bara filer och kostar inga tokens.** Bara Autokontroll och Autolärande startar körningar av sig själva, och båda är av som standard.
- **Vad som läses:**
  - projektets filer;
  - för lärandet och den uppskattade besparingen, Claude Codes lokala utskrifter av det här projektet (`~/.claude/projects/<project>/`);
  - för optimerarens plan, texten i de nyaste förfrågningarna i de utskrifterna (högst 30, var och en avkortad till 400 tecken), som dess urval. Den går till din sessions modell som vilken fil Claude läser som helst; dess rapport innehåller bara antal.
- **Vad som lämnar din dator:** inget utöver din Claude Code-sessions egna modellanrop. Se [PRIVACY.md](../PRIVACY.md).

## Vad den inte gör ännu

- **Optimerarens balans är en uppskattning.** Dess 4 varv per läsning kalibrerades på två projekt, och dess urval är modellens bedömning av vilka filer varje uppgift skulle läsa. Efter en uppdelning visar kontrollens avsnitt "Topic file reads" de verkliga läsningarna.
- **En ämnesfil delas bara vid sina rubriker.** Ett avsnitt över storleksgränsen utan underavsnitt kan inte delas, och behålls helt; om du grupperar det under underavsnitt för hand kan en senare plan dela upp det.
- **En ämnesfils uppdelning görs mer för storleksgränsen än för tokens.** En ämnesfil betalas bara när en uppgift läser den, så dess uppskattning är en vägledning: i vårt andra projekt var uppskattningen för varje föreslagen uppdelning en liten förlust.
- **Tröskelvärdena och standardvärdena för storleksgränserna är bedömningsvärden.** De kommer från en handfull projekt, från ett tomt till ett vars kärna hade vuxit förbi 50 KB.
- **Modellens del av en kontroll kan skilja sig mellan körningar.** Skriptets del är exakt.
