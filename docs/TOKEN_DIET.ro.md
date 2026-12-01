# Dietă de tokeni

> **Nou în 0.2.0.** O pagină în panou care măsoară ce poartă fiecare cerere a unui proiect fără să folosească, propune omiterea instrumentelor pe care proiectul nu le folosește niciodată și marchează un agent care dă tot peste aceeași eroare. Citește doar fișiere de pe calculatorul tău, nu apelează niciun model și nu costă tokeni. Schimbă ceva doar când apeși un buton de pe pagina ei. Părțile care nu sunt încă construite sunt listate la [Ce nu este încă](#ce-nu-este-încă).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Videoclip: Dieta de tokeni, 1 minut și 34 de secunde"></a><br>Un videoclip de 1:34, narat în engleză.</p>

Fiecare cerere pe care o trimite Claude Code poartă mai mult decât conversația ta: descrierile instrumentelor lui, lista instrumentelor pe care le poate încărca la cerere, instrucțiunile serverelor MCP, lista skill-urilor. Cea mai mare parte e acolo pentru cazul în care va fi nevoie de ea. Într-un proiect anume, mare parte din ea nu e folosită niciodată.

Dieta de tokeni se uită la ce au folosit efectiv sesiunile unui proiect, compară cu ce poartă fiecare cerere și arată diferența, în tokeni pe cerere și ca cost al unei săptămâni. Unde dovezile sunt puternice, propune omiterea unui instrument sau a unui server MCP din sesiunile acelui proiect.

Cum am măsurat și ce alte moduri de a economisi tokeni am încercat se găsesc în [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ro.md#dieta-de-tokeni).

## Cuprins

- [Unde se duc tokenii](#unde-se-duc-tokenii)
- [Primii pași](#primii-pași)
- [Instrumente](#instrumente)
  - [Măsurătoarea](#măsurătoarea)
  - [Când este propus un instrument](#când-este-propus-un-instrument)
  - [Omite, păstrează, readu](#omite-păstrează-readu)
  - [Dacă un instrument omis e totuși necesar](#dacă-un-instrument-omis-e-totuși-necesar)
- [Semnul de buclă](#semnul-de-buclă)
- [Setările](#setările)
- [Avantaje și dezavantaje](#avantaje-și-dezavantaje)
- [Pagina din panou](#pagina-din-panou)
- [Dovezi pentru reguli](#dovezi-pentru-reguli)
- [Siguranță](#siguranță)
- [Cost și date](#cost-și-date)
- [Un exemplu](#un-exemplu)
- [Ce nu este încă](#ce-nu-este-încă)

## Unde se duc tokenii

- **Fiecare cerere poartă instrumentele sesiunii.** Descrierea unui instrument integrat sau, pentru un instrument încărcat la cerere, o linie în lista unor astfel de instrumente; la fel pentru instrumentele fiecărui server MCP; instrucțiunile serverelor MCP; lista skill-urilor; descrierile agenților personalizați.
- **Cache-ul promptului face asta ieftin, nu gratuit.** După prima cerere a unei sesiuni, aceste părți se citesc din cache la o fracțiune din prețul de intrare. Totuși se plătesc la fiecare cerere și se scriu din nou în cache ori de câte ori pornește o sesiune sau un agent, sau expiră cache-ul. Fiecare subagent poartă propria copie.
- **Panoul nu atinge niciodată instrumentele unei conversații în curs.** Schimbarea instrumentelor în mijlocul unei conversații i-ar strica cache-ul, ceea ce costă mai mult decât economisește. Un instrument omis dispare de la următoarea sesiune sau de la următoarea compactare a conversației, când cache-ul se reface oricum.
- **O a doua sursă, mai mică, este o tură blocată:** un agent care rulează iar și iar aceeași comandă care eșuează. Panoul o marchează, ca să poți interveni. Nu face nimic în privința ei singur.

## Primii pași

1. Deschide cu `t` pagina optimizărilor a panoului. Rândul **Dietă de tokeni** arată partea nefolosită, de pildă `~2.4k nefolosiți pe cerere ▸`.
2. Apasă rândul ca să-i deschizi pagina. Măsoară din nou când se deschide; prima măsurătoare durează câteva secunde.
3. Atât. Pagina măsoară singură o dată pe zi, puțin după o pornire interactivă, și spune când merită o privire: un `▲ 2 noi` galben pe rând și un `▲` lângă `t` în arbore.

Un proiect nou arată `încă prea puține sesiuni: 1 din 3` până când sunt înregistrate trei sesiuni interactive și nu propune nimic până când nu există dovezile de mai jos.

## Instrumente

### Măsurătoarea

- **Ce încarcă sesiunea** vine chiar de la Claude Code: lista de instrumente a sesiunii și defalcarea contextului, ambele citite local, fără nicio cerere către API.
- **Ce a folosit proiectul** vine din transcrierile proprii ale Claude Code pentru acest proiect, pe acest calculator: ce instrumente au rulat, în conversația principală și în fiecare subagent, ce skill-uri au fost pornite, ce tipuri de agenți.
- **Nefolosit** este ce încarcă sesiunea și nu a folosit niciuna din cele mai noi 30 de sesiuni interactive. Pagina îl arată pe grupe, instrumentele și serverele MCP unul câte unul, cele mai grele primele:
  - **instrumente integrate** și **servere MCP** (un server contează doar când niciunul din instrumentele lui nu a rulat): acestea pot fi omise;
  - **instrucțiuni MCP**, **skill-uri** și **tipuri de agenți**: doar măsurate, deocamdată.
- **Costul săptămânii** este partea nefolosită înmulțită cu cererile conversației principale din ultimele șapte zile, la prețul de citire din cache, plus o scriere în cache pe sesiune. Numără doar conversația principală, deci este o limită inferioară, iar pagina o spune (`≥ $1.20 pe săptămână · estimare`).
- O dimensiune pe care Claude Code nu o detaliază este estimată după numele instrumentului și marcată cu `~`.

### Când este propus un instrument

Un instrument este propus pentru omitere doar pe dovezi puternice:

- **de la ultima lui folosire, cel puțin 10 sesiuni interactive pe cel puțin 14 zile** au trecut fără el;
- un instrument rar, dar scump de pierdut, cere de trei ori pe atât (`NotebookEdit`: 30 de sesiuni pe 42 de zile);
- un server MCP este propus întreg, și doar când niciunul din instrumentele lui nu a rulat.

Pagina ține o mică evidență a fiecărei sesiuni citite și a ultimei zile de folosire a fiecărui instrument, timp de 60 de zile. Așa că dovezile pot cuprinde mai multe zile decât cele 30 de sesiuni pe care le măsoară, iar nicio transcriere nu este citită de două ori. La o instalare nouă, prima propunere vine când s-au adunat 14 zile de istoric.

**Niciodată propuse**, oricare ar fi dovezile: suprafața de lucru (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), instrumentele proprii ale tale (`AskUserQuestion`, modul de plan, lista de sarcini, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) și web-ul (`WebFetch`, `WebSearch`). Un instrument care lipsește dintre acestea ar înrăutăți imediat o sesiune.

### Omite, păstrează, readu

Sub fiecare propunere:

- **`► omite`** scoate instrumentul, sau fiecare instrument al serverului MCP, din sesiunile acestui proiect. Se ține pentru proiect în depozitul propriu al panoului; nu se scrie niciun fișier, nimic nu se schimbă în git.
- **`✕ păstrează`** îl păstrează, iar pagina nu-l mai propune niciodată. `► omite` rămâne, dacă te răzgândești.
- **`► omite toate`**, lângă numele unei grupe, omite deodată toate propunerile grupei.

Ce este omis se arată sub **Omise**, cu ce economisește pe cerere, și cu un **`↺ readu`** sub fiecare; **`↺ readu toate`**, lângă acest nume, le readuce pe toate. Readus, un instrument se întoarce și este păstrat de atunci încolo.

**Când intră în vigoare:** lista de instrumente a sesiunii se schimbă imediat, și o comutare de pe pagină la fel. O conversație în curs păstrează instrumentele pe care le-a declarat deja până la următoarea compactare, ca să-i reziste cache-ul; un instrument pe care l-a doar listat iese din listă cu o scurtă notă pentru model. O sesiune nouă pornește fără ele.

### Dacă un instrument omis e totuși necesar

Sesiunea nu-l mai oferă, iar un apel al lui este refuzat cu un motiv. Deschide pagina și apasă `↺ readu`: următoarea sesiune îl are din nou. Oprirea **Omite instrumente**, sau a întregii Diete de tokeni, readuce deodată fiecare instrument. La fel face oprirea modului sau eliminarea lui: ce a omis el trăiește doar cât rulează.

## Semnul de buclă

- **Ce numără:** ultimele 40 de apeluri de instrument ale fiecărui agent, și ale conversației principale. Un eșec este un apel încheiat cu eroare, după prima lui linie grăitoare, cu căile, numerele și adresele mascate, ca să fie recunoscut același eșec.
- **Ce nu este eșec:** o permisiune refuzată de tine, o întrerupere (Esc) și o căutare care n-a găsit nimic (`grep`, `rg`, `findstr`, `diff`, `test` fără ieșire).
- **`↻3`**, galben, lângă numele unui agent: același eșec a revenit de trei ori în ultimele lui apeluri. Linia de sub nume o spune în cuvinte: `aceeași eroare 3×`.
- **`pare blocat`**: o citire mai strictă, când fereastra e lungă, multe fișiere sunt editate iar și iar, eșecurile sunt frecvente și o parte bună din ele se repetă.
- Semnul conversației principale o ia de la capăt la următorul tău prompt.
- **Doar urmărește.** Nu oprește niciodată o tură sau un agent și nu trimite niciun mesaj. Este un semn ca să te uiți la transcrierea agentului și să intervii.

## Setările

Toate trei sunt pornite implicit, și toate trei sunt sus pe pagina Dietei de tokeni și în `/config`.

| Setare | Implicit | Ce face |
|---|---|---|
| Dietă de tokeni (`tokenDiet`) | pornit | Toată pagina: măsurătoarea, propunerile, semnul de buclă. Oprit: nu se citește și nu se măsoară nimic. |
| Semn de buclă (`dietLoops`) | pornit | `↻` lângă un agent. |
| Omite instrumente (`dietTools`) | pornit | Propunerile și butoanele lor, și ce este omis. Oprit: nimic propus sau omis, iar ce a fost omis revine. |

- **Oprește semnul de buclă** când munca ta repetă intenționat o comandă care eșuează, cum ar fi o sesiune lungă de depanare care rulează iar și iar același test.
- **Oprește Omite instrumente** când organizația ta gestionează instrumentele sesiunii sau când preferi să nu le schimbi deloc. Măsurătoarea rămâne.
- **Oprește Dieta de tokeni** când nu vrei ca panoul să-ți citească deloc transcrierile.

## Avantaje și dezavantaje

| Ce câștigi | Ce poate costa |
|---|---|
| Mai puțini tokeni la fiecare cerere și în fiecare subagent, pentru instrumente pe care un proiect nu le folosește niciodată | Un instrument omis pe care l-ar fi folosit o sarcină ulterioară: sesiunea îi refuză apelul până îl readuci |
| Un număr pentru ce poartă sesiunea, pe grupe, din propria ta muncă | Transcrierile sunt citite pe calculatorul tău (se păstrează nume și numărători, niciodată textul muncii) |
| Un semn când un agent dă iar și iar de același zid | Un semn unde repeți intenționat un eșec (oprește-l) |
| Niciun apel către model, niciun token, nimic schimbat fără o apăsare | O primă propunere abia după două săptămâni de istoric |

## Pagina din panou

<p align="center"><img src="hud-diet.gif" width="440" alt="Dieta de tokeni în Forge HUD: patru propuneri noi pe pagina optimizărilor, apoi pagina ei; un server și un instrument sunt omise, iar instrumentul este readus"></p>

- **Rândul paginii optimizărilor:** `Dietă de tokeni   ~2.4k nefolosiți pe cerere ▸`; cât măsoară, un spinner; `▲ 2 noi` în galben pentru propuneri pe care nu le-ai văzut încă, iar `▸` pulsează când nimic altceva de pe pagină nu pulsează.
- **Pagina Dietei de tokeni**, de sus:
  - cele trei comutatoare, fiecare cu o linie despre el;
  - **Instrumente:** `Nefolosit aici` în tokeni pe cerere, estimarea săptămânii, grupele cu instrumentele și serverele unul câte unul, fiecare propunere cu `► omite   ✕ păstrează`, una păstrată cu `păstrat`, și `► omite toate` lângă o grupă cu propuneri;
  - **Omise**, cu `↺ readu toate` alături și `↺ readu` sub fiecare;
  - **Măsurat pe:** sesiunile și zilele pe care se sprijină și când a măsurat;
  - o notă.
- **În arbore:** `↻n` lângă un agent și un `▲` lângă `t` cât timp așteaptă propuneri noi.
- **`h` pe pagină** deschide ajutorul ei, care explică fiecare rând, semn și buton.

## Dovezi pentru reguli

Învățarea bazei de cunoștințe poate acum da unei reguli despre o comandă sau despre mediu un **detector**, iar analiza bazei de cunoștințe numără cât de des au apărut, au ținut sau au fost contrazise astfel de reguli în sesiunile tale. O regulă pe care sesiunile au contrazis-o de curând este marcată cu `▲` pe pagina bazei de cunoștințe. Aceasta ține de uneltele bazei de cunoștințe: vezi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ro.md#dovezi-pentru-reguli).

## Siguranță

Ce nu face niciodată Dieta de tokeni:

- **să apeleze un model** sau să cheltuiască un token;
- **să schimbe ceva fără o apăsare:** nu omite niciodată singură un instrument;
- **să atingă instrumentele unei conversații în curs**, ceea ce i-ar strica cache-ul;
- **să scrie un fișier pentru instrumente**, să atingă propriile tale reguli de permisiuni sau git;
- **să oprească o tură sau un agent**, ori să trimită unuia un mesaj;
- **să omită suprafața de lucru, instrumentele proprii ale tale sau web-ul.**

## Cost și date

- **Este gratuită.** Nu apelează niciun model.
- **Ce citește:** transcrierile Claude Code ale proiectului în care te afli, sub `~/.claude/projects/` (sau `CLAUDE_CONFIG_DIR`), doar partea nouă a fiecăreia de la ultima citire; lista de instrumente a sesiunii și defalcarea contextului, ambele locale.
- **Ce păstrează,** în depozitul propriu al panoului de pe acest calculator (`~/.claude/plugins/store/`): pentru fiecare din cele mai noi 30 de sesiuni, numele instrumentelor, skill-urilor și tipurilor de agenți folosite și cererile ei pe zi; evidența ultimelor 60 de zile (ziua fiecărei sesiuni, ultima zi de folosire a fiecărui instrument); ultima măsurătoare; ce ai omis, păstrat și văzut. Niciodată textul muncii tale.
- **Nimic nu pleacă de pe calculatorul tău.**
- **Ca s-o elimini:** oprește Dieta de tokeni; ce păstrează se șterge odată cu depozitul modului.

## Un exemplu

Pe calculatorul unde a fost construită, un proiect a măsurat la prima rulare live:

- nefolosit, pe cerere: **~15.6k tokeni**: 21 de instrumente integrate (~3.6k), 15 servere MCP (~2.1k), instrucțiunile a 5 servere MCP (~2.2k), 46 de skill-uri (~7.7k);
- costul unei săptămâni, la prețul de citire din cache, doar al conversației principale: **cel puțin $13**;
- măsurătoarea a citit 362 MB de transcrieri în cam două secunde.

Acestea sunt cifrele unui singur calculator, date ca exemplu: ale tale depind de instrumentele, serverele MCP și skill-urile instalate și de felul în care lucrezi. Măsurătorile din spatele Dietei de tokeni se găsesc în [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ro.md#dieta-de-tokeni).

## Ce nu este încă

- **Omiterea skill-urilor, a instrucțiunilor MCP sau a tipurilor de agenți:** doar măsurate.
- **Un sunet sau o notificare pentru semnul de buclă**, și un mesaj gata făcut pentru un agent blocat: reluarea propriilor noastre sesiuni a găsit prea puține ture blocate ca să le justifice, așa că s-a construit doar semnul.
- **Fapte de mediu învățate din eșecuri** (de pildă, un program lipsă și forma care funcționează): planificate, dar prea rare în propriile noastre sesiuni ca să le construim deocamdată.
- **Un mod automat** care omite un instrument fără o apăsare: nu este planificat.
