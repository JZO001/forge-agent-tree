# Agent Tree // Forge

**Vezi tot. Controlează fiecare agent. Cheltuiește mai puțini tokeni.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#instalare)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#instalare)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#instalare)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#vezi-l-în-acțiune)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#utilizare)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#cum-se-comportă)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#vezi-l-în-acțiune)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#utilizare)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#bază-de-cunoștințe)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#dietă-de-tokeni)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Centrul tău de comandă pentru Claude Code.*

Observabilitate în timp real · Gestionare interactivă a agenților · Integrare nativă în terminal

**Agent Tree // Forge** este un mod (un plugin) pentru [Claude Code](https://claude.com/claude-code) care adaugă un panou lateral live în terminalul lui. Panoul arată tot ce rulează sesiunea curentă ca un singur arbore: conversația principală, fiecare subagent și fiecare rulare de workflow, plus apelurile advisorului. Fiecare vine cu modelul, effortul, starea, instrumentul curent și consumul de context, sub un antet cu contextul sesiunii, limitele de utilizare și costul.

**La ce folosește**

**Vezi unde se duc tokenii tăi. Apoi cheltuiește mai puțini.**

Într-o sesiune lungă de Claude Code, fiecare cerere plătește din nou tot ce poartă: instrucțiunile proiectului, lista de instrumente și întreaga conversație. Agent Tree // Forge arată unde se duc banii și taie ce nu e necesar.

| Funcție | Ce ne-a economisit | Prețul ei |
|---|---|---|
| [Bază de cunoștințe](#bază-de-cunoștințe): un nucleu mic; restul îl citește doar sarcina care are nevoie de el | **20% din cost** într-o săptămână de lucru real ($123 din $604) | rulările skill-urilor, când le pornești |
| [Compactare la un prag](#compactare-la-un-prag): pe o fereastră de 1M, conversația se compactează singură la 50% | **15–18% din costul conversațiilor principale** la o reluare a unor transcrieri reale (o limită superioară) | un apel de rezumat (la noi cam $0.41, de la 452k tokeni la 17k) |
| [Dietă de tokeni](#dietă-de-tokeni): la o apăsare, omite ce proiectul nu folosește niciodată | **cam 4.8k tokeni mai puțin la fiecare cerere**, la noi cam $9 pe săptămână | nimic: nu apelează niciun model |

Cele trei taie părți diferite ale unei cereri (instrucțiunile, conversația, lista de instrumente), așa că lucrează una lângă alta, dar procentele lor sunt din totaluri diferite și nu se adună. Cifrele vin din propria noastră muncă, iar ale tale pot fi diferite: de aceea optimizatorul bazei de cunoștințe calculează întâi, din munca proiectului tău, dacă o împărțire merită. Fiecare măsurătoare este publică, cu metoda, costul și greșelile ei: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ro.md).

**Vezi și controlează**
- **Ce face Claude, live:** fiecare agent, subagent și rulare de workflow într-un singur arbore, cu modelul, effortul, starea lui și instrumentul pe care îl rulează acum.
- **Consumul dintr-o privire:** fereastra de context, limitele de utilizare pe 5 ore și pe 7 zile cu orele lor de resetare, costul estimat și apelurile advisorului.
- **Control din panou:** schimbi modelul, effortul sau advisorul sesiunii, alegi ce primesc subagenții noi, muți un agent în curs pe alt model, trimiți unui agent un mesaj sau compactezi la o apăsare.
- **Un agent blocat:** `↻3` lângă un agent când aceeași eroare a revenit de trei ori, ca să-l vezi înainte să ardă mai mulți tokeni.
- **Instrucțiunile proiectului ținute la zi:** skill-uri care configurează, analizează și dezvoltă, din munca însăși, baza de cunoștințe pe care Claude Code o încarcă în fiecare sesiune.

**Unde și cu ce**
- Claude Code 2.1.328 sau mai nou, în interfața lui de terminal, pe Windows, macOS sau Linux. Rulează pe API-ul de moduri al Claude Code, care este în acces timpuriu și se poate schimba între versiuni.
- Panoul se andochează lângă conversație în modul ecran complet, când terminalul este destul de lat (cam 110 coloane); altfel îl deschide `/tree` (vezi [Nu apare panoul?](#nu-apare-panoul-tastează-tree)).
- Interfața lui vorbește 24 de limbi. Vine într-un aspect sci-fi, Forge HUD, sau într-unul clasic, cu sunete și notificări opționale.

Doar urmărește și nu schimbă nimic decât dacă alegi tu ceva în panou (nici un instrument omis de Dieta de tokeni nu este omis fără apăsarea ta). Nu face apeluri proprii către model: skill-urile bazei de cunoștințe și `/compact` rulează în sesiunea ta când le apeși, când modul compactează la prag (pornit implicit; un comutator îl oprește) sau, cu una din două opțiuni oprite implicit, când modul pornește singur un skill. Singurul lui apel în rețea este o verificare zilnică a propriei actualizări, pe care o poți opri (vezi [Actualizări](#actualizări) și [PRIVACY.md](../PRIVACY.md)).

---

## Cuprins

- [Noutăți](#noutăți)
- [Vezi-l în acțiune](#vezi-l-în-acțiune)
- [Instalare](#instalare)
  - [Nu apare panoul? Tastează `/tree`](#nu-apare-panoul-tastează-tree)
- [Cum se comportă](#cum-se-comportă)
- [Aspect și sunet](#aspect-și-sunet)
- [Notificări pe Windows](#notificări-pe-windows)
- [Utilizare](#utilizare)
- [Opțiuni](#opțiuni)
  - [Global sau doar sesiunea aceasta](#global-sau-doar-sesiunea-aceasta)
- [Actualizări](#actualizări)
- [Bază de cunoștințe](#bază-de-cunoștințe)
- [Dietă de tokeni](#dietă-de-tokeni)
- [Compactare la un prag](#compactare-la-un-prag)
- [Optimizarea tokenilor](#optimizarea-tokenilor)
- [Dezvoltare](#dezvoltare)
- [Cuvinte-cheie](#cuvinte-cheie)
- [Susține proiectul](#susține-proiectul)
- [Licență](#licență)

---

## Noutăți

Ce s-a schimbat în fiecare versiune, cea mai nouă prima, se găsește în [RELEASE_NOTES.md](RELEASE_NOTES.ro.md). Ghidurile skill-urilor bazei de cunoștințe, ale Dietei de tokeni și ale paginii contextului sunt tot în [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ro.md), [TOKEN_DIET.md](TOKEN_DIET.ro.md), [CONTEXT.md](CONTEXT.ro.md), iar cum măsurăm ce economisesc, în [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ro.md).

## Vezi-l în acțiune

**Videoclip.** Un videoclip scurt, narat în engleză, arată arborele de agenți la lucru. Apasă pe imagine ca să îl vezi pe YouTube. Baza de cunoștințe, Dieta de tokeni și pagina contextului au fiecare câte un videoclip în propria secțiune, mai jos.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Videoclip: arborele de agenți, 1 minut și 24 de secunde"></a></p>

**Arborele** (1:24). Toți agenții într-un singur arbore, antetul, un agent care așteaptă aprobarea sau care e blocat pe o eroare, controlul din panou, o rulare de workflow.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD cât lucrează Claude: antetul cu modelul, contextul, limitele și advisorul; arborele de agenți cu o cometă care aleargă pe liniile lui; jurnalul care scrie în cel mai nou rând al său"></p>

**Cât lucrează Claude.** Antetul rezumă sesiunea: modelul și effortul, gradul de umplere a contextului, limitele de utilizare și advisorul. Sub el fiecare agent este un rând cu modelul lui, instrumentul curent și consumul de context, iar o cometă aleargă pe liniile arborelui. Un agent care dă tot peste aceeași eroare primește un `↻` galben și numărul (aici explorerul, `↻4 · aceeași eroare 4×`). Jurnalul de jos scrie ce tocmai s-a întâmplat.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Un panou de alegere care se desfășoară sub antet: modelul sesiunii, cel în uz aprins"><br><b>Panouri de alegere.</b> Un <code>▾</code> deschide un panou sub antet: modelul, effortul sau advisorul sesiunii, ori ce primesc subagenții noi. Alegerea rulează aceeași comandă pe care ai tasta-o (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), iar antetul o arată în așteptare până intră în vigoare.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Panoul de mesaj la baza panoului: un rând de effort și un mesaj scris pentru un agent"><br><b>Un mesaj pentru un agent.</b> <code>✎</code> de pe rândul unui agent deschide un panou de mesaj la baza panoului. Un agent în curs citește mesajul la următorul pas, iar unul terminat reia lucrul cu el, la effortul ales deasupra câmpului.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="O rulare de workflow ca un singur rând, cu agenții ei dedesubt și o bară de echipă cu stările lor"><br><b>Rulări de workflow.</b> O rulare de workflow este un singur rând: numele ei, agenții numărați pe stări, timpul și o bară de echipă cu stările lor. Agenții ei la lucru atârnă dedesubt, iar o apăsare pe rând îi arată pe toți.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Un arbore gol cu un radar care mătură lângă cuvintele Încă nu există subagenți"><br><b>Un arbore gol.</b> Până pornește primul subagent, un radar mătură lângă „Încă nu există subagenți.” Antetul și jurnalul funcționează ca de obicei.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Pagina bazei de cunoștințe: ce încarcă fiecare sesiune, verdictul ultimei analize, butoanele skill-urilor și opțiunile; o analiză rapidă așteaptă tura, rulează, iar verdictul devine lasă-l așa"><br><b>Pagina bazei de cunoștințe.</b> <code>t</code>, apoi <code>Bază de cunoștințe</code>: ce încarcă fiecare sesiune, verdictul ultimei analize și ce s-a schimbat, cu un buton pentru fiecare skill. Aici <code>► rapidă</code> așteaptă să se încheie tura lui Claude, rulează, iar verdictul ei trece din „fă ordine manual” în „lasă-l așa”.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Dieta de tokeni: patru propuneri noi pe pagina optimizărilor, apoi pagina ei; un server și un instrument sunt omise, iar instrumentul este readus"><br><b>Dieta de tokeni.</b> <code>t</code>, apoi <code>Dietă de tokeni</code>: ce poartă fiecare cerere și proiectul nu folosește niciodată. Aici pagina optimizărilor arată <code>▲ 4 noi</code>; pe pagină un server MCP și un instrument integrat sunt omise cu <code>► omite</code>, iar instrumentul este readus cu <code>↺ readu</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Secvența de pornire: titlul se scrie, sistemele raportează OK, apoi panoul se desenează"><br><b>Pornirea.</b> La prima deschidere a panoului, Forge HUD pornește: titlul se scrie, sistemele raportează, apoi panoul se desenează. Opțiunea Mișcare, sau setarea de mișcare redusă a Claude Code, oprește aceasta și orice alt efect.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Instalare

Dintr-un terminal:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Într-o sesiune:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Nu apare panoul? Tastează `/tree`

Panoul se deschide singur doar la pornirea unei sesiuni, în modul ecran complet al Claude Code, într-un terminal lat de cam 110 coloane sau mai mult. În alte situații, la început nu apare nimic, și este normal:

- **Tastează `/tree` în prompt.** Deschide panoul: lângă conversație într-un terminal lat în ecran complet, altfel în linie, deasupra promptului. `/tree close` îl închide, iar `/tree` îl readuce.
- **Tocmai l-ai instalat într-o sesiune în curs?** Rulează întâi `/reload-plugins` sau repornește Claude Code, ca să se încarce modul.
- **Nu există comanda `/tree`?** Dacă alt plugin folosește deja numele, comanda modului este `/forge-tree`.
- **Deschide la pornire** (o opțiune, pornită implicit; `o` în panou, sau `/config`) hotărăște dacă se deschide singur.

## Cum se comportă

Modul urmărește. Schimbă ceva doar când alegi tu în panou:
- modelul, effortul sau advisorul sesiunii (rulează pentru tine `/model`, `/effort` sau `/advisor`, ca și cum le-ai tasta);
- modelul și effortul pe care le primesc subagenții noi, pentru sesiune;
- modelul unui subagent în curs, de la următoarea lui cerere;
- un mesaj trimis unui agent din panou și effortul cu care pleacă;
- opțiunile proprii ale modului, pe pagina lui de opțiuni (așa cum le setează `/config`);
- o compactare a conversației, după ce o confirmi în panoul ei (rulează `/compact`, ca și cum l-ai tasta; o tură în curs o ține pe loc până la sfârșitul ei);
- o compactare la pragul pe care îl setezi, cu comutatorul ei `Singur` pornit (pornit implicit; oprit, vine în schimb o sugestie; vezi [Compactare la un prag](#compactare-la-un-prag));
- un skill al bazei de cunoștințe, din `►` de pe pagina lui (rulează skill-ul, ca și cum l-ai tasta);
- cele două setări ale politicii bazei de cunoștințe a unui proiect (`AI/README.md`): modul de învățare și limitele de dimensiune, fiecare cu o copie de siguranță întâi.

Doar trei opțiuni lasă modul să pornească singur ceva: două un skill al bazei de cunoștințe, amândouă oprite implicit (vezi [Bază de cunoștințe](#bază-de-cunoștințe)), și a treia o compactare, pornită implicit (vezi [Compactare la un prag](#compactare-la-un-prag)). Orice alt hook își trece evenimentul mai departe neschimbat, la fel și o eroare a modului.

## Aspect și sunet

Vine într-un aspect sci-fi, **Forge HUD**: o bară de titlu cu o lampă de stare, șine etichetate între grupuri, bare cu LED-uri, sesiunea principală ca un nucleu violet la rădăcina arborelui, panouri în paranteze de colț, o paletă neon și o placă bleumarin pe tema întunecată. Și se mișcă: o cometă aleargă pe fiecare linie a arborelui, nucleul bate cât lucrează Claude, rândurile noi ale jurnalului se scriu singure, numele unui agent nou se materializează, unul terminat clipește, unul eșuat are un glitch, panourile se desfășoară, o linie de scanare trece, un radar mătură un arbore gol, iar panoul pornește la prima deschidere. Aspectul clasic este la o opțiune distanță, iar opțiunea Mișcare le oprește pe toate. Poate reda și **sunete sci-fi** pentru ce se întâmplă: un apel advisor, un agent care pornește, termină, eșuează sau așteaptă, sfârșitul unei ture, o alertă roșie, contextul care atinge pragul compactării, pornirea panoului. Sunt pornite implicit, în afară de apelul advisorului și pornirea unui agent nou; fiecare are comutatorul său.

Trimite și **notificări** prin canalul propriu de notificări al Claude Code, așa că te ajung și când ești departe de terminal: când un agent te așteaptă, un agent sau o rulare de workflow eșuează, o rulare de workflow se termină, răspunsul principal la promptul tău e gata (nu când l-ai oprit cu Esc, nici pentru o tură trezită de o sarcină din fundal) sau se ridică o alertă roșie. Un tip vine cel mult o dată la 10 secunde (setarea Interval de pe pagina notificărilor: oprit, 5, 10, 20, 30 sau 60 de secunde); ce vine între timp se combină în următoarea. În aplicația desktop Claude o notificare apare doar dacă nu te-ai întors în sesiune în 20 de secunde (sau în intervalul setat, unde acesta e mai scurt); un terminal o arată imediat, în măsura în care o permite canalul lui de notificări. Unde Claude Code nu are canal în terminal (Windows Terminal, de exemplu), pe Windows modul o arată el însuși ca notificare Windows (vezi [Notificări pe Windows](#notificări-pe-windows)). Sunt pornite implicit, iar fiecare are comutatorul său; pagina notificărilor arată ce a ieșit din ultima.

## Notificări pe Windows

Claude Code trimite o notificare prin canalul pe care îl numesc setările lui (`/config` → Notifications). Lăsat pe `auto`, acel canal nu găsește nimic în Windows Terminal, așa că singur nu s-ar afișa nicio notificare acolo. În acest caz modul își afișează notificările el însuși:

- **Ca notificare Windows**, prin Windows PowerShell, care vine cu Windows 10 și 11 (niciun modul de instalat). Windows o listează sub **Windows PowerShell**, cu titlul `Agent Tree // Forge`.
- **Silențios**, fiindcă sunetele proprii ale modului vorbesc în locul ei (cu Sunet pornit).
- **Una pe tip** în centrul de notificări: una mai nouă o înlocuiește pe cea veche, așa că nu se adună.
- **Imediat**: un terminal nu are un „doar când ești plecat”, așa că, cu comutatoarele implicite, sfârșitul fiecărui răspuns principal aduce una. Orice eveniment poate fi oprit pe pagina notificărilor (`o`, apoi `Evenimente de notificare`).
- **Doar unde Claude Code nu are canal**: niciodată când ai oprit notificările în Claude Code, nici când ai ales acolo un canal, cum e clopoțelul terminalului.
- **Windows hotărăște dacă apare bannerul**: în Do not disturb, sau cu notificările oprite pentru Windows PowerShell, ajunge doar în centrul de notificări.

Pagina notificărilor arată ce a ieșit din ultima sub titlul ei (`ultima: ✓ trimisă ca notificare Windows`, sau de ce nu s-a afișat nimic), iar `►` de acolo trimite acum un test al oricărui eveniment.

## Utilizare

- În modul ecran complet, panoul se deschide lângă conversație la pornirea unei sesiuni, dacă terminalul este destul de lat (cam 110 coloane sau mai mult).
- Altfel, sau după ce l-ai închis, îl deschizi cu `/tree`. Îl închizi cu `/tree close`.
- Apasă `ctrl+x tab` ca să focalizezi panoul. Apoi:
  - `↑` / `↓` se mută între butoanele panoului (rândul unui agent are două sau trei: rândul, `✎` și modelul unui agent în curs).
  - `Enter` sau un clic deschide transcrierea unui agent în vederea principală.
  - Rândul `main` te duce înapoi la conversație.
  - `f` arată sau ascunde agenții terminați.
  - `l` arată sau ascunde jurnalul. Atât `f`, cât și `l` sunt ținute minte pentru sesiunile următoare.
  - `o` deschide pagina de opțiuni: fiecare opțiune a modului, comutată sau mărită pas cu pas la o apăsare (`pornit`/`oprit`, `− 5 +`), și limba. Alegerile intră în setările Claude Code, așa cum le salvează `/config`, pentru fiecare sesiune. Rândul ei `Evenimente sonore ▸` deschide pagina sunetelor: fiecare sunet cu `►` ca să-l auzi acum și cu comutatorul lui. Rândul ei `Evenimente de notificare ▸` deschide pagina notificărilor: fiecare notificare cu `►` ca să trimiți acum un test (un toast spune dacă a plecat și pe ce canal) și cu comutatorul ei.
  - `t` deschide pagina optimizărilor, un rând pentru fiecare mod de a cheltui mai puțini tokeni. `Bază de cunoștințe` deschide pagina bazei de cunoștințe (vezi [Bază de cunoștințe](#bază-de-cunoștințe)), iar `Context` pagina contextului: compactează acum și pragul de la care panoul spune că merită compactarea (vezi [Compactare la un prag](#compactare-la-un-prag)). Un `▲` galben lângă `t` spune că una dintre ele cere o privire.
  - `h` deschide legenda; spune și cum se închide panoul (`/tree close`) și cum se deschide din nou (`/tree`). Pe o pagină (opțiuni, sunete, notificări, optimizări, bază de cunoștințe, context), `h` deschide ajutorul propriu al paginii, care explică fiecare rând și buton al ei.
  - Un ajutor sau o pagină mai înaltă decât panoul se răsfoiește: `j` merge o pagină în jos, `k` una în sus, iar rândul `▲  ▼  9–16 / 34` de deasupra tastelor face la fel. Nimic nu este lăsat deoparte.
  - Pe pagini, ce se poate apăsa este cyan: `►` rulează ceva acum, `●` marchează valoarea în uz, iar `○` o alta pe care o alege o apăsare.
- `▾Opus 5.5 · ▾xhigh` în al doilea rând: apasă modelul sau effortul ca să alegi altul într-un panou sub antet. Panoul rulează pentru tine `/model` sau `/effort`, așa că Claude Code salvează alegerea și ca implicit pentru sesiunile noi, ca atunci când le tastezi. Până intră în vigoare, rândul o arată în așteptare (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: apasă-l ca să alegi advisorul (Fable, Opus, Sonnet) sau să-l oprești; panoul rulează pentru tine `/advisor`.
- `▾47%` în rândul contextului: apasă-l ca să compactezi conversația. Un panou sub antet spune ce citește compactarea și îți cere confirmarea (`► compactează acum`); apoi panoul rulează pentru tine `/compact`. Cât lucrează Claude, așteaptă sfârșitul turei (`‖ în coadă`), apoi rândul spune `se compactează`. Unde contextul a atins pragul compactării, `▾` pulsează (vezi [Compactare la un prag](#compactare-la-un-prag)).
- `agenți  model: ▾auto   effort: ▾auto`: ce primesc subagenții noi, doar în această sesiune. Un model ales aici se aplică și unde Claude cere altul (nu pentru fork-uri, rulări reluate sau agenți de workflow). Un effort ales aici merge cu fiecare cerere a subagenților care pornesc după aceea; agenții deja la lucru îl păstrează pe al lor. Un `/resume` readuce alegerea sesiunii.
- `▾Haiku 5.5 · low` pe rândul unui subagent în curs: apasă modelul ca să muți agentul pe altul de la următoarea lui cerere (`auto` îi dă înapoi modelul propriu). Un model nou citește din nou contextul agentului la prețul lui. Restul rândului deschide în continuare transcrierea agentului. Effortul unui agent în curs nu poate fi schimbat: Claude Code păstrează nivelul cu care a pornit rularea lui.
- `✎` pe rândul unui agent: scrie-i agentului un mesaj. Se deschide un panou încadrat la baza panoului, cu effortul cu care se trimite (`auto` păstrează effortul propriu al agentului) și, sub el, un câmp de trei rânduri care derulează (`↑` / `↓` se mută în el); `Enter` trimite, `Shift+Enter` începe un rând nou, `×` închide. Un agent în curs îl citește la următoarea lui cerere; unul terminat reia lucrul cu el. Jurnalul notează fiecare mesaj trimis; unul care nu a fost livrat ține panoul deschis și spune de ce. Ce ai scris se păstrează cât timp panoul e închis.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` este o rulare de workflow: un singur rând pentru toată rularea, cu numele ei, când a pornit (unde e loc), câți agenți a pornit și unde se află ei, și timpul ei. Sub el sunt agenții la lucru, în așteptare sau eșuați; cei terminați sunt doar numărați. Apasă rândul ca să-i arăți pe toți agenții lui și din nou ca să-i pliezi (`f` îi arată pe ai tuturor rulărilor). Descrierea scriptului de workflow este pe rândul de dedesubt. Jurnalul notează când pornește o rulare și cum se termină, nu fiecare agent al ei. Agenții unei rulări nu primesc mesaje și nu li se schimbă modelul: într-un test, un mesaj trimis unuia nu a ajuns la workflow, ci a pornit după aceea o a doua rulare a acelui agent.
- `+ încă n` la baza arborelui, unde panoul nu poate cuprinde toți agenții: apasă-l ca să răsfoiești tot arborele, câte un rând pe agent, antetul și tastele rămânând pe loc. `▲` și `▼` întorc pagina (fiecare pagină păstrează ultimul rând al celei dinainte), `×` te duce înapoi. Când totul încape din nou (un panou mai înalt, agenți care termină), panoul revine singur.
- `▾en` la capătul rândului de sus este limba panoului. Apasă-o (un clic, sau `ctrl+x tab`, săgețile și `Enter`) și alege una din 24 în panoul care se deschide sub antet: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Alegerea se păstrează pentru fiecare sesiune. Până alegi, panoul urmează setarea `language` a Claude Code, apoi limba de afișare a sistemului, altfel engleza.

| Semn | Înțeles |
|---|---|
| `⠹` | rulează (spinnerul este desenat în culoarea modelului) |
| `✓` | gata (verde) |
| `✗` | eșuat |
| `■` | oprit (galben) |
| `◌` | pornește (în culoarea modelului) |
| `‖` | așteaptă |
| `○` | inactiv (în culoarea modelului) |
| `◆` | apel advisor (un instrument de pe server; Claude decide când îl apelează). Chiar sub rândul contextului, blocul advisorului arată modelul lui, câte apeluri au făcut sesiunea principală și agenții, ultimul apel (cine, cu cât timp în urmă, cât a durat) și durata medie a apelurilor |
| `◆2` | lângă un agent: a întrebat advisorul de două ori |
| `ctx` | cota ferestrei de context ca vreme, scara token-weather: ☀ <25% galben, ☁ <50% cyan, ☂ <75% albastru, ☇ <90% magenta, ↯ 90%+ roșu |
| `643.6k / 1M` | rândul contextului: tokenii în uz față de fereastră, așa cum îi scrie banda token-weather |
| `▾47%` | cota contextului; apasă-o ca să compactezi conversația (rulează `/compact` după ce confirmi); pulsează unde compactarea merită (sugestia compactării) |
| `‖ în coadă` / `se compactează` | o compactare cerută de tine, care așteaptă sfârșitul turei, apoi rulează; un skill al bazei de cunoștințe arată `‖ în coadă`, apoi un spinner, la fel |
| `▲ +23.7k` / `▼` | cum a crescut sau a scăzut contextul în ultima tură principală (o compactare îl micșorează) |
| `~` | cota contextului este o estimare locală: imediat după o pornire, un `/resume`, un `/clear` sau o compactare, până când primul răspuns o măsoară |
| `≈$` | estimare de cost de partea clientului, nu factura |
| `sesiune` / `tot` | utilizarea planului, câte un rând pe fereastră (cele 5 ore ale sesiunii; cea a săptămânii, care numără utilizarea tuturor modelelor): o bară și cota folosită (verde, galben de la 60%, roșu de la 90%; ambele sunt opțiuni), apoi când se resetează, ora locală (o altă zi cu numele ei: `vineri 18:12`) și cât mai e până atunci (`resetare 16:24 · în 2h12min`). Panourile înguste le numesc `5h` și `7z`. Rândurile apar după ce un răspuns a raportat limitele, și doar pe un abonament; de la pornirea unei sesiuni se arată ultimele cunoscute, marcate cu `~` (ferestrele deja resetate sunt omise), până când un răspuns le confirmă. Un /resume sau /clear le păstrează: sunt ale contului, nu ale sesiunii |
| `▾en` | limba panoului; apasă-o ca să alegi una din 24 |
| `▾Opus 5.5` / `▾xhigh` | modelul și effortul sesiunii; apasă ca să le schimbi (rulează `/model` / `/effort`) |
| `→ Sonnet` | un model sau effort cerut de panou, până intră în vigoare |
| `◆ ▾Fable 5.2` | advisorul; apasă ca să-l schimbi sau să-l oprești (rulează `/advisor`) |
| `agenți ▾auto` | ce primesc subagenții noi, în această sesiune: modelul și effortul lor |
| `▾Haiku 5.5` | pe rândul unui agent în curs: îi schimbă modelul de la următoarea lui cerere |
| `▾→Sonnet` | o schimbare pentru un agent în curs, până a plecat o cerere cu ea |
| `✎` | lângă modelul unui agent: îi trimite un mesaj (unul terminat reia lucrul) |
| `▣` | o rulare de workflow, cu agenții ei dedesubt, în culoarea liniei arborelui (roșu când a eșuat); apasă ca să-i arăți pe toți agenții ei |
| `× 6  4✓ 1⠹ 1✗` | agenții unei rulări de workflow: câți a pornit, apoi câți sunt gata (verde), la lucru (culoarea modelului), eșuați (roșu); în așteptare `‖` și opriți `■` în galben |
| `▲  ▼  9–16 / 34  ×` | tot arborele câte o pagină, după apăsarea `+ încă n`: întoarce pagina, ce rânduri se văd din câte, înapoi |
| `▲  ▼  9–16 / 34` | un ajutor sau o pagină mai înaltă decât panoul; `j` și `k` întorc și ele pagina |
| `►` | pe o pagină: rulează ceva acum (un skill, un sunet, o notificare de test, o compactare) |
| `●` / `○` | pe o pagină: valoarea în uz / o alta, pe care o alege o apăsare |
| `▲` lângă `t` | una din paginile optimizărilor cere o privire: baza de cunoștințe (o limită de dimensiune depășită, un verdict care cere muncă, o compactare din care se poate învăța), Dieta de tokeni (propuneri noi) sau contextul (sugestia compactării) |
| `↻3` lângă un agent | aceeași eroare a revenit de 3 ori în ultimele lui apeluri (semnul de buclă al Dietei de tokeni; doar urmărește) |
| `· high` | effort, lângă modelul sesiunii și al fiecărui agent: low, med, high, xhigh, max (panou îngust: lo, md, hi, xh, mx) |

## Opțiuni

Se setează pe pagina de opțiuni a panoului (`o`) sau din `/config`; amândouă le salvează la fel. Sunt **globale**: Claude Code le ține în setările tale de utilizator (`~/.claude/settings.json`, sub `pluginConfigs`), pentru fiecare sesiune și fiecare proiect. O copie rulată cu `--plugin-dir` își ține propriile opțiuni (`forge-agent-tree@inline`), separat de una instalată.

| Opțiune | Implicit | |
|---|---|---|
| Deschide la pornire | pornit | Deschide panoul când pornește o sesiune interactivă |
| Forge HUD | pornit | Aspectul sci-fi; oprit: aspectul clasic. Pe o temă deschisă sau ANSI păstrează culorile cu nume ale Claude Code și nu desenează placă |
| Mișcare | pornit | Spinnerul cât lucrează Claude; o lumină care aleargă pe barele de trei celule sau mai mult și un puls pe fiecare linie a arborelui, și când e inactiv. Setarea de mișcare redusă a Claude Code o oprește și ea |
| Lățime | 56 | Coloanele pe care le cere panoul andocat; o lățime trasă cu mâna câștigă |
| Rânduri de jurnal | 5 | Câte rânduri de jurnal arată panoul (de la 0 la 20; vederea îngustă cel mult unul); 0 ascunde jurnalul |
| Limite: galben de la | 60 | Cota (%) de la care bara sesiunii sau a tuturor modelelor devine galbenă, iar lampa HUD arată CAUTION |
| Limite: roșu de la | 90 | Cota (%) de la care devine roșie, iar lampa arată CRITICAL; peste cea galbenă |
| Sunet | pornit | Toate sunetele panoului deodată; fiecare eveniment are comutatorul lui pe pagina sunetelor: agent gata, agent eșuat, agent în așteptare, tură încheiată, alertă roșie, compactare și pornire sunt pornite, apel advisor și agent pornit sunt oprite. macOS le redă singur, Windows prin PowerShell, Linux prin `paplay` sau `aplay` |
| Notificări | pornit | Toate notificările deodată, prin canalul de notificări al Claude Code (`/config`); fiecare eveniment are comutatorul lui pe pagina notificărilor, toate pornite: agent în așteptare, eșec, workflow încheiat, tură încheiată, alertă roșie; iar Intervalul de acolo, 10 secunde implicit, este cât de des vine cel mult un tip. Textul numește agentul, rularea de workflow sau începutul promptului tău. Pe Windows, unde Claude Code nu are canal în terminal, modul o arată ca notificare Windows prin PowerShell (vezi [Notificări pe Windows](#notificări-pe-windows)) |
| Rând deasupra promptului | pornit | Cât timp panoul e închis, un rând deasupra promptului se citește ca al token-weather, cu bara de context a panoului acolo unde token-weather desenează graficul lui, iar după ea agenții la lucru: `☁ Înnorat  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k tura trecută  ⠹ 2 rulează · 1 așteaptă`. Unde e și rândul propriu al token-weather, acesta păstrează doar agenții la lucru |
| Actualizare automată | pornit | O dată pe zi, o copie instalată din marketplace verifică pe GitHub o versiune mai nouă și o instalează (vezi [Actualizări](#actualizări)) |
| Bază de cunoștințe: analiză cu | script | Cum numără analiza bazei de cunoștințe când o pornește pagina ei: `script` (Node; exact, mai puțini tokeni) sau `model` (fără Node; mai mulți tokeni, mai puțin exact). `oprit` nu arată cifre în timp real pe pagină, doar pe cele ale ultimului raport, și nicio automatizare (vezi [Bază de cunoștințe](#bază-de-cunoștințe)) |
| Bază de cunoștințe: automatizare | pornit | Renumără cifrele paginii bazei de cunoștințe la pornire, după o tură care a modificat un fișier al bazei și la temporizatorul ei; o problemă pune un `▲` galben lângă `t`. Doar citește fișiere și nu costă tokeni |
| Bază de cunoștințe: temporizator | 10 | Cu automatizarea pornită, renumără și la fiecare atâtea minute (0, 5, 10 sau 30), ca să se vadă și o modificare făcută în alt editor |
| Bază de cunoștințe: analiză automată | oprit | Cu automatizarea pornită, la o problemă nouă modul pornește singur analiza rapidă, o dată pentru fiecare stare a bazei de cunoștințe, când Claude e inactiv. Costă tokeni |
| Bază de cunoștințe: învață după o compactare | oprit | După ce conversația e compactată, modul pornește singur învățarea la sfârșitul turei, o dată la o compactare. Costă tokeni |
| Dietă de tokeni | pornit | Măsoară ce poartă fiecare cerere și proiectul acesta nu folosește niciodată, din transcrierile locale ale proiectului; fără tokeni (vezi [Dietă de tokeni](#dietă-de-tokeni)) |
| Dietă de tokeni: semn de buclă | pornit | `↻n` lângă un agent când aceeași eroare a revenit de n ori în ultimele lui 40 de apeluri; doar urmărește |
| Dietă de tokeni: omite instrumente | pornit | Propune instrumentele și serverele MCP pe care proiectul nu le-a folosit niciodată; `► omite` scoate unul din sesiunile acestui proiect, `↺ readu` îl aduce înapoi. Oprit: nimic propus sau omis |
| Compactare: prag | 50 | La sfârșitul unei ture, de la această cotă (%) a ferestrei de context, panoul spune că merită compactarea: `▾` din antet pulsează, un sunet și un aviz o dată. De la 20 la 90, cu pasul de 5, sau oprit; niciodată înainte ca contextul să fi crescut cu 200k de tokeni peste ultima bază (vezi [Compactare la un prag](#compactare-la-un-prag)) |
| Compactare: singur | pornit | La prag, modul rulează singur `/compact` la sfârșitul turei, în locul sugestiei; niciodată cât lucrează un subagent sau o rulare de workflow. Costă un apel de rezumat, iar detaliile se pierd |
| Compactare: aviz | pornit | Avizul sugestiei, o dată pe ciclu; niciunul cât modul compactează singur. Sunetul lui e pe pagina sunetelor (`Compactare`) |

### Global sau doar sesiunea aceasta

Ce setează panoul și cât durează:

| Ținut | Ce | Unde |
|---|---|---|
| **Global**, fiecare sesiune | opțiunile de mai sus | setările de utilizator ale Claude Code (`pluginConfigs`) |
| | limba panoului (`▾en`) | depozitul propriu al modului |
| | modelul (`▾Opus 5.5`), effortul (`▾xhigh`) și advisorul (`◆ ▾Fable`) sesiunii | setările Claude Code: panoul rulează `/model`, `/effort` și `/advisor`, care le salvează ca implicite pentru sesiunile noi |
| | dacă agenții terminați (`f`) și jurnalul (`l`) se arată | depozitul propriu al modului |
| | când a rulat ultima verificare de actualizare (o dată pe zi, vezi [Actualizări](#actualizări)) | depozitul propriu al modului |
| **Acest proiect** | modul de învățare și limitele de dimensiune ale bazei de cunoștințe | politica proiectului, `AI/README.md`, pe care o schimbă pagina bazei de cunoștințe (cu o copie de siguranță sub `AI/.kb/`); toți cei care lucrează la proiect o împart după ce e comisă |
| | ce stare a bazei de cunoștințe a verificat modul singur (Bază de cunoștințe: analiză automată) | depozitul propriu al modului, pe folderul proiectului |
| | măsurătoarea Dietei de tokeni, instrumentele omise sau păstrate de tine | depozitul propriu al modului, pe folderul proiectului |
| **Doar această sesiune** | modelul și effortul pe care le primesc subagenții noi (`agenți  model: ▾auto   effort: ▾auto`) | depozitul propriu al modului, pe sesiune: un `/resume` le readuce, o sesiune nouă pornește pe `auto` |
| | un subagent în curs mutat pe alt model | acel agent, cât rulează |
| | effortul trimis cu un mesaj către un subagent | următoarele cereri ale acelui agent |
| | setările compactării, acolo unde pe pagina contextului e în vigoare `Această sesiune` (implicit) | înregistrarea sesiunii: un `/resume` le readuce; o sesiune nouă pornește cu o copie a celor globale |
| | rulările de workflow deschise sau pliate, vederea afișată (arbore, un ajutor, o pagină) | până se termină sesiunea |

## Actualizări

Claude Code actualizează pluginurile dintr-un marketplace doar unde acel marketplace are actualizarea automată pornită, iar pentru marketplace-urile în afara celor oficiale este oprită. Așa că modul verifică singur:

- **Când:** o dată pe zi, la pornirea unei sesiuni interactive; nu ține niciodată pe loc pornirea.
- **Cum:**
  1. `claude plugin list --json` îi spune versiunea instalată și dacă a venit dintr-un marketplace. O copie rulată dintr-un folder (`--plugin-dir`) nu se actualizează niciodată.
  2. O cerere citește versiunea din `plugin.json` al depozitului de pe GitHub.
  3. Doar când aceasta este mai mare rulează `claude plugin update forge-agent-tree@<marketplace>`.
- **După aceea:** o notificare spune că versiunea nouă este instalată; `/reload-plugins` sau o repornire o încarcă. Dacă actualizarea eșuează, notificarea dă comanda de rulat manual, iar acea versiune nu se mai încearcă.
- **Oprit:** opțiunea Actualizare automată (pagina de opțiuni sau `/config`), sau oricare din acestea setate: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Confidențialitate:** ce trimite verificarea și cui se găsește în [PRIVACY.md](../PRIVACY.md).

Actualizarea automată proprie a Claude Code se poate porni și pentru acest marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Bază de cunoștințe

Claude Code încarcă fișierul de instrucțiuni al unui proiect (`CLAUDE.md` și ce importă el) în fiecare sesiune și în fiecare agent pe care îl pornește. Modul aduce patru skill-uri care țin acel fișier mic și actual:

- **`forge-kb-init`** configurează un nucleu mic (`AGENTS.md`) cu o hartă a fișierelor tematice, pe care o sarcină le citește doar când are nevoie de ele, o politică și o regulă de învățare. Pune câteva întrebări, propune fișierele și le scrie doar după ce aprobi. Nu suprascrie niciodată.
- **`forge-kb-check`** verifică dimensiunea, repetițiile, textul vechi, contradicțiile și referințele moarte și spune dacă să-l lași, să-l ordonezi sau să-l împarți. Doar citește.
- **`forge-kb-learn`** păstrează ce a învățat o sesiune, după un criteriu strict și cu dovezi. Scrie singur și notează în jurnal, sau propune întâi, după cum spune politica proiectului.
- **`forge-kb-optimize`** împarte nucleul unde merită: întâi estimează, din sarcinile recente ale proiectului însuși, ce iese din nucleu față de ce ar reciti sarcinile, și mută textul cuvânt cu cuvânt doar unde balanța merită. Împarte și fișierele tematice care trec de limita lor de dimensiune, pe un singur nivel și pe secțiuni, ordonează ce a găsit analiza, iar la cerere parcurge fiecare rând. Scrie doar după ce aprobi, cu o copie de siguranță.

Apasă `t`, apoi `Bază de cunoștințe`. Pagina arată ce încarcă fiecare sesiune, verdictul ultimei analize și ce s-a schimbat de atunci, cu un buton pentru fiecare skill, plus modul de învățare și limitele de dimensiune ale politicii. Până când baza de cunoștințe este configurată, un bloc `Primii pași` în locul ei numerotează pașii și marchează pe cel de făcut. O rulare este o tură obișnuită a sesiunii tale și costă tokeni. Nimic nu rulează singur decât dacă pornești una din două opțiuni.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Videoclip: baza de cunoștințe, 1 minut și 19 secunde"></a></p>

**Baza de cunoștințe** (1:19). Init întreabă și propune, o analiză dă verdictul, munca o îmbogățește, iar optimizatorul planifică o împărțire.

Totul despre ea, de la prima configurare la verdicte, se găsește în [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ro.md).

## Dietă de tokeni

Fiecare cerere poartă instrumentele sesiunii, lista instrumentelor pe care le poate încărca la cerere, instrucțiunile serverelor MCP și lista skill-urilor, fie că munca le folosește, fie că nu. Dieta de tokeni măsoară, din sesiunile proprii ale proiectului de pe calculatorul tău, ce poartă fiecare cerere și proiectul nu folosește niciodată, în tokeni pe cerere și ca cost al unei săptămâni.

- **Instrumentele și serverele MCP** pe care nicio sesiune nu le-a folosit în cel puțin 10 sesiuni în două săptămâni sunt propuse: `► omite` scoate unul din sesiunile acestui proiect, `✕ păstrează` oprește propunerea, `↺ readu` aduce unul înapoi. O conversație în curs își păstrează instrumentele până la următoarea compactare, ca să-i reziste cache-ul.
- **Semnul de buclă:** `↻3` lângă un agent când aceeași eroare a revenit de trei ori în ultimele lui apeluri. Doar urmărește.
- **Fără apel către model, fără tokeni, fără fișier scris.** Suprafața de lucru, instrumentele proprii ale tale și web-ul nu sunt propuse niciodată.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Videoclip: Dieta de tokeni, 1 minut și 34 de secunde"></a></p>

**Dieta de tokeni** (1:34). Ce poartă fiecare cerere și proiectul nu folosește niciodată: omis la o apăsare și readus la fel de ușor.

Apasă `t`, apoi `Dietă de tokeni`. Totul despre ea se găsește în [TOKEN_DIET.md](TOKEN_DIET.ro.md).

## Compactare la un prag

Fiecare cerere citește întreaga conversație din cache-ul promptului. Pe o fereastră de 1M, o conversație poate crește la sute de mii de tokeni înainte ca Claude Code s-o compacteze singur (aproape de limita ferestrei sau după aproximativ o oră de inactivitate), iar fiecare cerere o plătește în întregime. O compactare lasă în loc un rezumat, așa că cererile de după ea poartă mai puțin.

- **Implicit, singur:** la sfârșitul unei ture, unde contextul a atins pragul (implicit 50%), modul rulează singur `/compact`, fără sunet sau aviz; jurnalul o notează.
- **O sugestie, cu un comutator:** cu `Singur` oprit, `▾` din antet pulsează în schimb, pagina contextului spune cât economisește pe cerere o compactare acum, iar un sunet și un aviz vin o dată. Tu decizi: rândul `Context` al paginii compactează după o confirmare.
- **Doar unde merită:** niciodată înainte ca contextul să fi crescut cu 200k de tokeni peste ultima bază (ce purta o cerere imediat după ultima compactare), niciodată peste 90% (cea a Claude Code vine întâi), nu cât lucrează un subagent sau o rulare de workflow și nu în 10 minute de la ultima compactare. Pe o fereastră de 200k, asta nu se întâmplă aproape niciodată, iar acolo compactarea proprie a Claude Code ajunge.
- **Global sau această sesiune:** setările sunt cele proprii acestei sesiuni (implicit) sau opțiunile globale (`/config`). O sesiune pornește cu amândouă la fel și le păstrează peste un `/resume`. O schimbare făcută pe pagină rămâne în această sesiune; ca să le schimbi pentru sesiunile noi, alege întâi `Global` sau setează-le în `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Videoclip: pagina contextului, 1 minut și 4 secunde"></a></p>

**Pagina contextului** (1:04). Unde se află conversația, o compactare la prag la sfârșitul unei ture, sau doar o sugestie.

O compactare costă un apel de rezumat, iar detaliile se pierd: Claude poate citi din nou fișiere. Apasă `t`, apoi `Context`. Totul despre ea se găsește în [CONTEXT.md](CONTEXT.ro.md); cum am făcut calculul pe transcrieri reale, în [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ro.md#compactare-la-un-prag).

## Optimizarea tokenilor

Lucrăm la moduri de a cheltui mai puțini tokeni fără răspunsuri mai proaste.

- **Optimizarea bazei de cunoștințe** ține mic ce încarcă fiecare sesiune: un nucleu și fișiere tematice citite doar când o sarcină are nevoie de ele. Configurarea, analiza, învățarea și optimizatorul vin cu modul (vezi [Bază de cunoștințe](#bază-de-cunoștințe)); metoda funcționează și manual.
- **Dieta de tokeni** măsoară ce poartă fiecare cerere și un proiect nu folosește niciodată, și omite instrumentele nefolosite la o apăsare (vezi [Dietă de tokeni](#dietă-de-tokeni)).
- **Compactarea la un prag** compactează conversația de îndată ce compactarea merită (pornită implicit) sau, cu acel comutator oprit, spune când merită (vezi [Compactare la un prag](#compactare-la-un-prag)).
- **Indiciile de delegare** sunt încă în stadiul de cercetare. Când o sarcină poate fi împărțită, modelul ar da părți din ea unor subagenți, fiecare pe un model și un nivel de effort potrivite părții.

Documentăm totul deschis: metoda, măsurătorile, costurile și greșelile se găsesc în [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ro.md).

## Dezvoltare

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Fișiere:
- `hooks/register.tsx`: hook-urile.
- `hooks/model.ts`: schimbările de stare ca funcții pure.
- `hooks/layout.ts`: panoul ca rânduri dimensionate după coloanele și rândurile lui.
- `hooks/format.ts`: nume, numere și lățimi; timpi în limba panoului.
- `hooks/words.ts` și `hooks/langs-*.ts`: cuvintele panoului în fiecare dintre cele 24 de limbi ale lui.
- `hooks/update.ts`: verificarea zilnică a actualizării, ca decizii pure.
- `hooks/kb/`: deciziile bazei de cunoștințe ca funcții pure, comune scripturilor skill-urilor și panoului.
- `scripts/`: intrarea Node a skill-urilor (Node 22.18 sau mai nou); doar citește și scrie fișiere.
- `skills/forge-kb-*/`: skill-urile bazei de cunoștințe.
- `types/index.d.ts`: contractul `$.state`.

## Cuvinte-cheie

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

## Susține proiectul

**Agent Tree // Forge** este dezvoltat și întreținut independent și oferit gratuit.

Dacă acest plugin îți economisește timp de dezvoltare, te ajută în afaceri sau îți ușurează munca de zi cu zi, te rugăm să iei în considerare să dai depozitului un ⭐ pe GitHub.

- ⭐ [Dă o stea depozitului](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Împărtășește-ne părerile și experiențele tale
- 🐛 [Raportează erori și propune îmbunătățiri](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Recomandă pluginul altor dezvoltatori
- ☕ Gândește-te să sponsorizezi dezvoltarea lui în continuare

Chiar și o simplă stea pe GitHub este un mod semnificativ de a mulțumi.

**Open source se poate folosi gratuit, dar nu se creează și nu se întreține gratuit.**

---

## Licență

Apache-2.0
