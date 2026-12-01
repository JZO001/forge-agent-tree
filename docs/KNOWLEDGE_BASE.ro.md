# Bază de cunoștințe

> **Nou în 0.2.0.** Patru skill-uri și o pagină în panou configurează, analizează, dezvoltă și optimizează instrucțiunile pe care Claude Code le încarcă în fiecare sesiune a unui proiect. Rulează doar când le pornești tu sau când activezi una din două opțiuni oprite implicit. Părțile care nu sunt încă construite sunt listate la [Ce nu este încă](#ce-nu-este-încă).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Videoclip: baza de cunoștințe, 1 minut și 19 secunde"></a><br>Un videoclip de 1:19, narat în engleză.</p>

Claude Code încarcă fișierul de instrucțiuni al unui proiect în fiecare sesiune. Acesta este `CLAUDE.md`, împreună cu fiecare fișier pe care îl importă. Fiecare subagent de uz general și fiecare agent de workflow îl încarcă din nou. Un astfel de fișier tinde să crească până când cea mai mare parte din el privește alte sarcini decât cea de față.

O bază de cunoștințe îl ține mic. Are două părți:
- un **nucleu** de care are nevoie fiecare sarcină;
- **fișiere tematice** pe care o sarcină le citește doar când are nevoie de ele.

Nucleul conține o **hartă**, care numește sarcinile ce trebuie să citească fiecare fișier tematic.

Metoda din spatele ei, măsurătorile și ce costă se găsesc în [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ro.md#optimizarea-bazei-de-cunoștințe).

## Cuprins

- [Structura](#structura)
- [De ce să ții nucleul mic](#de-ce-să-ții-nucleul-mic)
- [Primii pași](#primii-pași)
- [Skill-urile](#skill-urile)
  - [forge-kb-init: configurează-o](#forge-kb-init-configurează-o)
  - [forge-kb-check: este în formă?](#forge-kb-check-este-în-formă)
  - [forge-kb-learn: ține-o în creștere](#forge-kb-learn-ține-o-în-creștere)
  - [forge-kb-optimize: împarte-o unde merită, ordonează-o](#forge-kb-optimize-împarte-o-unde-merită-ordonează-o)
- [Dovezi pentru reguli](#dovezi-pentru-reguli)
- [Cele două setări ale politicii](#cele-două-setări-ale-politicii)
- [Pagina din panou](#pagina-din-panou)
- [Siguranță](#siguranță)
- [Cerințe](#cerințe)
- [Cost și date](#cost-și-date)
- [Ce nu este încă](#ce-nu-este-încă)

## Structura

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

- **Nucleul este `AGENTS.md`**, iar `CLAUDE.md` doar îl importă, fiindcă și alte unelte de programare citesc `AGENTS.md`.
- **Harta este ceea ce o face să funcționeze.** Fiecare rând numește un fișier tematic și sarcinile care trebuie să-l citească întâi, de exemplu „când atingi fluxul de plată sau o rambursare”. Numește sarcinile și tema, nu doar fișierele: în testele noastre, un declanșator care numea doar fișiere nu a pornit pentru o sarcină care privea tema lui.
- **„Always”** conține câteva reguli de o linie pe care fiecare sarcină trebuie să le respecte, fiecare cu trimitere la fișierul cu detaliile. O regulă costisitoare de încălcat și care străbate mai multe teme își are locul aici. O astfel de linie a funcționat chiar și când fișierul tematic nu a fost deschis.
- **Împarte-o cu echipa.** Fă commit pentru `CLAUDE.md`, `AGENTS.md` și `AI/`, ca toți cei care lucrează la proiect să primească aceleași instrucțiuni. Doar `AI/.kb/` rămâne în afara controlului versiunilor. Asta configurează init-ul, dacă nu ceri altfel.

## De ce să ții nucleul mic

- **Fiecare linie a nucleului se plătește iar și iar.**
  - Când pornește o sesiune sau un agent, sau când cache-ul promptului a expirat, nucleul se scrie în cache. Claude Code folosește durata de viață a cache-ului de o oră, iar scrierea în el costă dublul prețului de intrare.
  - La fiecare altă cerere, nucleul se citește din cache la o mică fracțiune din prețul de intrare.
- **Câștigul este cel mai mare unde multe contexte pornesc la rece:** subagenți, agenți de workflow, rulări headless, un cache expirat. Într-o conversație lungă nucleul se citește din cache, ceea ce e ieftin, deci economia acolo e mică. Fiecare sesiune câștigă totuși loc în contextul ei.
- **Și citirea fișierelor tematice costă.** Un fișier tematic citit de o sarcină rămâne în contextul ei, iar citirea poate cere ture în plus. O împărțire merită doar când declanșatoarele sunt precise. Dacă fiecare sarcină citește fiecare fișier tematic, nu se economisește nimic.
- **Nicio promisiune.**
  - Nu promitem răspunsuri mai bune.
  - Pe un abonament, nu putem spune cu cât mai încet se consumă limitele de utilizare.

## Primii pași

1. **Instalează modul** (vezi [README](README.ro.md#instalare)). Skill-urile vin cu el.
2. **Deschide pagina.** În folderul proiectului, deschide panoul și apasă `t` (pagina optimizărilor). Până când baza de cunoștințe este configurată, rândul ei spune `neconfigurată · ← începe aici ▸`. Apasă-o.
   - Sau tastează `/forge-agent-tree:forge-kb-init`: Claude Code listează skill-urile sub numele pluginului.
3. **Urmează blocul `Primii pași`.** Numerotează pașii și marchează pe cel de făcut: pasul pulsează, iar un indiciu de lângă el o spune (`← începe aici`). Analiza, Învățarea și Optimizarea se deschid după ce Init a scris cadrul: un nucleu cu o politică. Contează și un nucleu fără regula de învățare; pagina spune atunci că Claude învață doar la cerere.
4. **Apasă `► Init`.**
   - Cercetează proiectul și pune câteva întrebări într-un singur mesaj. Fiecare întrebare poate fi sărită, iar „valorile implicite” este și ea un răspuns.
   - Apoi propune fișierele: arborele lor, scopul și declanșatorul fiecărui fișier și o schiță a nucleului. Încă nu scrie nimic.
5. **Aprobă.** Citește propunerea, apoi apasă `► scrie` (pulsează, `← când Claude a propus`), sau rulează din nou skill-ul cu `write`.
   - `► scrie` apare imediat ce se încheie tura init-ului, și după întrebările lui: pagina nu poate deosebi întrebările de o propunere. Apasă-o după ce Claude a propus fișierele.
   - Dacă un `write` n-a scris nimic, `► scrie` revine o dată, în caz că Claude a propus în loc să scrie. Un al doilea `write` care nu scrie nimic înseamnă că nu era nimic de scris, iar butonul nu mai revine.
   - De ce a doua apăsare: permisiunile unui skill durează doar cât tura în care a fost pornit.
   - Un simplu „da” merge și el, dar atunci Claude Code îți cere permisiunea înainte de fiecare scriere.
6. **De acum încolo** se arată toată pagina:
   - `► rapidă` pulsează, cu `← apoi: un prim verdict`, până la prima analiză. Analizează baza de cunoștințe și dă un verdict;
   - învățarea o ține la zi (vezi [mai jos](#forge-kb-learn-ține-o-în-creștere)).

## Skill-urile

Fiecare skill rulează ca o tură obișnuită a sesiunii tale, pe modelul ei, ca și cum l-ai fi tastat. Butoanele panoului îl tastează pentru tine. Cât timp Claude e ocupat, Claude Code pune rularea în coadă până la sfârșitul turei.

### forge-kb-init: configurează-o

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Ceea ce adaugă o bază de cunoștințe nu este un rezumat al codului: codul se descrie singur, iar o copie se abate de la el. Init-ul scrie trei lucruri:
1. **Cadrul:**
   - nucleul cu harta lui, regulile de păstrare și regula de învățare;
   - un `CLAUDE.md` care doar importă nucleul;
   - politica;
   - fișiere tematice pentru domeniile proiectului.
2. **Ce știu doar oamenii:** pentru ce este proiectul, deciziile și de ce, și ce nu trebuie făcut. Vine din răspunsurile tale, niciodată din presupuneri.
3. **O hartă minimă a proiectului:** doar ce este lent de aflat. Adică cum se construiește, se testează și se rulează proiectul, punctele lui de intrare și un tabel scurt al folderelor de sus.

**Pașii:**
1. **O cercetare.** Citește ce încarcă Claude Code, fișierele tematice, politica, fișierele de instrucțiuni ale altor unelte, manifestele, CI, documentele și folderele, și mărimea și vechimea istoricului.
2. **Un interviu**, fiecare întrebare putând fi sărită:
   - pentru ce este proiectul și pentru cine;
   - limba în care să vorbească cu tine (implicit, cea în care scrii) și limba bazei de cunoștințe (implicit, engleza);
   - deciziile de până acum, ce nu trebuie făcut și ce nu se va construi;
   - modul de lucru;
   - convențiile pe care codul nu le arată;
   - dacă să țină baza de cunoștințe în afara controlului versiunilor (implicit, nu);
   - modul de învățare (implicit, scrie singur).
3. **O propunere** și o oprire până o aprobi.
4. **Scrierea**: întâi o copie de siguranță, apoi fișierele, apoi garda (vezi [Siguranță](#siguranță)).

**Pe un proiect care are deja instrucțiuni:**
- **Nu suprascrie niciodată.** Ce adaugă merge lângă textul existent, iar garda verifică dacă fiecare linie care era acolo mai este. O linie poate fi fost mutată și în alt fișier.
- **Un `CLAUDE.md` cu conținut** are textul mutat cuvânt cu cuvânt în `AGENTS.md` și devine importul.
- **Un `AGENTS.md` sau o politică existentă rămân.** Se propun doar părțile cadrului care le lipsesc, în vocea lor proprie.
- **Fișierele de instrucțiuni ale altor unelte** (Copilot, Cursor, Gemini) sunt citite: regulile lor de proiect sunt propuse pentru nucleu, cu sursa lor. Niciunul nu este șters.
- **Nu împarte și nu ordonează.** Sugerează analiza, care spune dacă este nevoie de vreuna.

**În altă limbă,** fiecare fișier se scrie în acea limbă, cu o singură excepție: linia politicii cu limitele de dimensiune rămâne în engleză, fiindcă uneltele o citesc.

### forge-kb-check: este în formă?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Verifică nucleul și fișierele tematice și dă un verdict.

**Ce verifică:**
- **Numărat de un script,** exact și gratuit:
  - dimensiunile, față de limitele de dimensiune ale proiectului;
  - repetițiile, cuvânt cu cuvânt;
  - referințele moarte către fișiere și căi care nu există, și către o secțiune doar prin titlu (`see "Sounds"`) când acea secțiune se află în alt fișier, cum le lasă o împărțire;
  - dacă `AI/.kb/` este ignorat de controlul versiunilor;
  - ce s-a schimbat de când a fost înregistrată baza de cunoștințe, de pildă o secțiune nouă adăugată la finalul nucleului.
- **Judecat de model:**
  - repetițiile în alte cuvinte;
  - textul vechi;
  - contradicțiile;
  - ce părți ale nucleului țin de o singură temă: partea din nucleu care ar putea fi împărțită.
- **Cu `thorough`,** verifică și până la 10 afirmații față de cod.

**Doar citește.** Scrie raportul și nimic altceva, sub `AI/.kb/`: `check-<time>.md` cu un `.json` alături, și `check-latest.json` pentru panou.

**Verdictele:**

| Verdict | Când | Ce faci |
|---|---|---|
| ▲ **Împarte-l** | Nucleul depășește limita de dimensiune, iar jumătate din el sau mai mult ar putea fi împărțit. Acest verdict vine înaintea celorlalte. | Rulează [optimizatorul](#forge-kb-optimize-împarte-o-unde-merită-ordonează-o): estimează întâi balanța și mută textul cuvânt cu cuvânt doar unde merită. |
| ▲ **Împarte-l mai mult** | La fel, unde există deja fișiere tematice. | La fel. |
| ✓ **Lasă-l așa** | Nucleul este în limita de dimensiune, cu cel mult 5 constatări de repetiții sau text vechi și fără defect. | Nimic. Raportul listează constatările, dacă vrei să le corectezi. |
| ✓ **Lasă-l așa, peste limită** | La fel, dar nucleul depășește limita. | Ridică limita de dimensiune a nucleului la valoarea propusă de raport: dimensiunea nucleului plus o zecime, rotunjită în sus la 5 KB. Folosește rândul `Limita de dimensiune a nucleului` al paginii sau editează linia politicii. |
| ▲ **Fă ordine manual** | Mai mult de 5 constatări, sau un defect, dar cel mult 10 în total. | Corectează constatările listate (fiecare vine cu `file:line`) sau cere-i lui Claude să le corecteze. |
| ▲ **Fă ordine** | Mai mult de 10 în total. | Rulează optimizatorul cu `tidy`: propune o modificare pentru fiecare constatare și le aplică pe cele pe care le păstrezi. |

- **Un defect contează indiferent de dimensiune:** o referință moartă, o contradicție sau o afirmație pe care codul o contrazice.
- **Ultimele patru verdicte se aplică** când nucleul este în limita de dimensiune, sau peste ea, dar cu mai puțin de jumătate împărțibilă.
- **Pragurile** (5, 10 și o jumătate) sunt valori de apreciere. Au fost stabilite pe câteva proiecte și sunt aceleași pentru orice proiect.

**Ce lasă în afara verdictului** (nou în 0.2.1):
- **Titlurile și linia de antet a unui fișier împărțit** nu se numără ca repetiții: o împărțire lasă intenționat titlul unei secțiuni mutate în vechiul ei loc.
- **O constatare păstrată intenționat:** o constatare pe care ordonarea optimizatorului a lăsat-o așa cum este, cu motivul ei, se înregistrează în `AI/.kb/kept.json`. Raportul o listează la „Kept on purpose”, iar verdictul o lasă deoparte până când textul ei se schimbă. Așa verdictul se stabilizează după o singură ordonare.
- **O referință prin vechiul loc al unei secțiuni mutate** duce în continuare acolo, prin trimiterea lăsată în locul ei. Raportul o listează pentru ordonare, care o poate îndrepta spre fișierul nou.
- **Fișierele tematice peste limita lor de dimensiune** sunt listate cu pasul care le împarte (`plan`-ul optimizatorului). Un fișier pe care un plan l-a păstrat întreg este listat separat, cu motivul lui.

**Economia estimată.** Raportul estimează și ce ar fi economisit o împărțire. Reia munca interactivă înregistrată a proiectului din transcrierile locale ale Claude Code, ca și cum partea nucleului care poate fi împărțită ar fi fost deja în fișiere tematice.
- Este o proiecție, nu o măsurătoare, iar verdictul nu depinde de ea.
- Un proiect fără istoric primește câștigul pe eveniment (o cerere din cache, o pornire la rece, un agent nou) și o zi-exemplu, etichetate ca atare.

**Citiri ale fișierelor tematice.** Unde există fișiere tematice, raportul numără și, din aceleași transcrieri locale, câte dintre cele mai noi sesiuni interactive (până la 30) au citit fiecare fișier tematic. Un fișier citit în cel puțin jumătate din ele, odată ce există 10 sesiuni, este numit: ar putea să-și aibă locul în nucleu. Este o măsurătoare, este doar listată, iar verdictul nu depinde de ea. Se numără doar citirile firului principal, nu ale unui subagent.

**Două moduri de a număra:**
- **`script`** (implicit): numără Node. Este exact și folosește mai puțini tokeni.
- **`model`**: modelul numără singur, fără Node. Costă mai mulți tokeni și este mai puțin exact.
- Unde lipsește Node, skill-ul o spune și oferă modul model. Nu comută niciodată singur.

### forge-kb-learn: ține-o în creștere

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Criteriul.** O intrare se adaugă doar dacă o sesiune viitoare nu ar putea afla asta din cod în cinci minute, și i-ar economisi acelei sesiuni ore întregi. Exemple sunt o măsurătoare, un zid în care ai dat, o alternativă respinsă (și de ce) sau o capcană. „Nimic care să merite păstrat” este un răspuns valid și frecvent.

**Învățarea se petrece în două feluri:**
1. **La sfârșitul unei sarcini, după regula de învățare a nucleului**, pe care o scrie init-ul. Claude se întreabă dacă sarcina a învățat ceva care trece criteriul. Dacă da, Claude scrie asta unde îi este locul, cu dovada ei, o notează în jurnal și își încheie răspunsul cu o linie care spune ce a scris. În modul care propune întâi, listează în schimb candidații. Dacă nimic nu trece criteriul, nu spune nimic. Aceasta nu cere o rulare separată.
2. **Skill-ul, pentru o recoltă deliberată:**
   - din această sesiune, de la ultima ei recoltă, până la ultima compactare (ce a venit după este încă în contextul lui Claude);
   - sau dintr-o sesiune trecută a proiectului (`session <id>`).

**Cum lucrează skill-ul:**
- **Citește un rezumat al transcrierii sesiunii:** cuvintele ambelor părți, o linie pentru fiecare apel de instrument, primele linii ale unei erori și răspunsurile subagenților. Lasă deoparte gândirea și rezultatele instrumentelor. O sesiune lungă se citește pe părți.
- **Corectează înainte să adauge.** Ce a dovedit munca că e greșit sau depășit vine întâi, fiecare corectură ca o intrare proprie.
- **Își îndrumă fiecare candidat:**
  - nucleul, doar pentru ce modelează fiecare sarcină;
  - un fișier tematic, unde va fi cititorul când are nevoie;
  - un comentariu de cod;
  - memoria personală a asistentului, pentru felul în care îi place unei persoane să lucreze. Le listează doar, nu le scrie;
  - sau nicăieri.

**Cele două moduri,** setate în politică:
- **Scrie singur** (implicit): scrie intrările și notează fiecare în `AI/.kb/learn-log.md`, cea mai nouă prima. O corectură păstrează textul vechi în jurnal.
- **Propune întâi:** listează candidații, numerotați, cu dovezile lor, și se oprește. `► scrie`, sau skill-ul cu `write 1 3`, le scrie pe cele pe care le păstrezi.
- **`propose`** listează întotdeauna întâi, indiferent de mod.

**Urmărește ce a scris** (nou în 0.2.0):
- **Un detector pentru o regulă despre o comandă sau despre mediu** (un program lipsă, o formă sau un flag de care are nevoie o comandă, o cale, o versiune), niciodată pentru o decizie de design. Vezi [Dovezi pentru reguli](#dovezi-pentru-reguli).
- **Nu adaugă niciodată la loc ce ai scos tu.** Când o intrare pe care jurnalul spune că a adăugat-o a dispărut din baza de cunoștințe, iar optimizatorul nu a mutat-o și nu a rescris-o, învățarea o ia drept scoasă de tine și nu o mai adaugă.

**Ce nu face niciodată:**
- **Nu scoate și nu răstoarnă niciodată o decizie a unei persoane**, cum ar fi o regulă pusă de tine sau un „won't do”. În schimb, ți-o listează.
- **Nu face niciodată commit.**

### forge-kb-optimize: împarte-o unde merită, ordonează-o

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Face două lucruri și scrie doar după ce aprobi:
1. **Împărțirea:** mută din nucleu în fișiere tematice, cuvânt cu cuvânt, ce le trebuie doar unor sarcini, unde balanța merită. Împarte și fișierele tematice care trec de limita lor de dimensiune.
2. **Ordonarea:** corectează ce a găsit analiza (repetiții, text vechi, referințe moarte) sau, la cerere, parcurge fiecare linie.

**De ce estimează întâi.** Mutarea textului din nucleu economisește tokenii lui la fiecare cerere a unei sesiuni care nu îl citește. O sesiune care îl citește plătește înapoi tokenii fișierului, iar fiecare citire cere ture în plus, fiecare recitind tot contextul. În testele noastre o împărțire a economisit 20% la un proiect și a costat cu 15% mai mult la altul: acolo a ieșit puțin din nucleu, iar cele mai multe sarcini au recitit fișierele noi, pe rând. De aceea optimizatorul estimează balanța înainte de a propune ceva și nu propune nimic când nu merită.

**`plan`** (implicit) doar citește:
1. **Un eșantion de sarcini ale proiectului însuși:** cele mai noi 30 de cereri din transcrierile locale ale Claude Code ale proiectului (prima cerere reală a unei sesiuni și fiecare de după `/clear` sau o pauză lungă). Cu mai puțin de 10, modelul scrie singur 15 sarcini tipice, iar raportul o spune.
2. **Trecerea modelului:** o țintă pentru fiecare bloc al nucleului (rămâne, un fișier tematic nou, unul existent), numele și declanșatorul fiecărui fișier nou și, pentru fiecare sarcină din eșantion, fișierele pe care le-ar citi. O sarcină al cărei text nu spune despre ce e vorba (o aprobare, un „continuă”) este marcată neclară și lăsată deoparte.
3. **Regulile, prin script:**
   - un fișier pe care l-ar citi jumătate din sarcini sau mai mult rămâne în nucleu;
   - două fișiere citite împreună de cel puțin 70% din sarcinile care citesc oricare dintre ele, unul sub 3 KB, devin unul;
   - un fișier sub 2 KB se alătură fișierului cu care e citit cel mai des sau rămâne în nucleu;
   - rândul fiecărui fișier nou în hartă se numără și el: se încarcă în fiecare sesiune.
4. **Balanța:** pentru fiecare fișier nou, tokenii lui la fiecare cerere a unei sesiuni care nu îl citește, față de 4 ture în plus din contextul sesiunii unde este citit. Lungimea sesiunii și contextul ei sunt medianele proiectului însuși, din transcrierile lui; cu mai puțin de 3 sesiuni înregistrate, valori implicite (40 de cereri, un context de 80k tokeni), iar raportul o spune. 4 ture la o citire au fost calibrate pe rulări măsurate ale a două proiecte. Unde există deja fișiere tematice și sunt destule sesiuni înregistrate, se folosesc cotele lor măsurate de citire.
5. **Verdictul:** „împarte-l” când economia netă atinge 10% din ce costă nucleul o sesiune; altfel „lasă-l cum este” și, unde nucleul depășește limita de dimensiune, sfatul de a ridica limita.

Raportul (`AI/.kb/optimize-<time>.md`) dă nucleul înainte și după, fișierele noi cu declanșatoarele și cotele lor, ce rămâne în nucleu și de ce, și balanța. Nu arată textul niciunei sarcini, doar numărători și cote.

**Fișiere tematice peste limita lor de dimensiune** (nou în 0.2.1). `plan` ia și fiecare fișier tematic care trece de limita lui de dimensiune, dacă un plan nu l-a păstrat întreg:
- **Modelul lucrează după schița fișierului:** secțiunile lui, iar o secțiune peste limită ca partea ei de început și subsecțiunile ei. Citește o parte doar unde un titlu nu spune destul, niciodată tot fișierul.
- **Un singur nivel, niciun arbore.** Un fișier nou stă lângă părintele lui, iar harta nucleului îl numește în rândul părintelui, cu momentul în care se citește: „Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.” Titlul unei secțiuni mutate rămâne în vechiul ei loc, cu „Moved word for word to `FRONTEND_DIALOGS.md` on …” sub el, ca referințele vechi să ducă în continuare acolo.
- **Limita de dimensiune decide ce se propune; estimarea doar informează.** Fiecare element spune cât ar economisi sau ar costa împărțirea în tokeni pe sesiune, la prețul citirii din cache. Un fișier tematic se plătește doar când o sarcină îl citește, așa că pe o bază de cunoștințe mare o împărțire economisește adesea puțin, iar raportul o spune: „proposed for the size limit”.
- **Spațiul nucleului.** Fiecare fișier nou adaugă o propoziție în harta nucleului, la fiecare cerere. Modelului i se spune cât spațiu mai are nucleul și preferă câteva fișiere largi în locul multor fișiere înguste. Raportul dă dimensiunea nucleului cu toate elementele: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB”.
- **Păstrat întreg:** un fișier care nu se împarte (o singură secțiune fără subsecțiuni, sau o arhivă pe care nu o citește nicio sarcină) este păstrat întreg, cu motivul lui. O împărțire care ar lăsa un fișier peste limită fie îl împarte mai departe, fie spune de ce acel fișier rămâne întreg. O împărțire pe care o lași în afara numerelor este și ea păstrată întreagă, după cuvântul tău. Fiecare se înregistrează în `AI/.kb/kept.json` și nu mai este propus până nu crește cu o zecime. Ca să-l planifici din nou, numește-l: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Rapoartele afișează această comandă lângă fiecare fișier păstrat întreg.

**`write`** este aprobarea: rulează skill-ul din nou cu `write` sau apasă `► scrie`. Ca să păstrezi doar unele elemente, dă numerele lor: `write 2,4` sau `write 1-5`. Orice nu este un număr sau un interval este refuzat și nu se scrie nimic. Un script face munca, fără model:
- întâi o copie de siguranță;
- blocurile se mută cuvânt cu cuvânt, sub titlurile sub care stăteau; fiecare fișier nou se deschide cu titlul lui și o linie care spune când se citește; harta primește câte un rând pe fișier, doar cu fișierul și declanșatorul lui;
- fiecare fișier își păstrează sfârșiturile de linie;
- **verificarea liniilor:** fiecare linie a vechiului nucleu trebuie să fie în fișierele noi cuvânt cu cuvânt. La o lipsă sau la o eroare a gărzii, scrierea este anulată și copia de siguranță restaurată;
- nu scrie nimic dacă baza de cunoștințe s-a schimbat de la plan;
- după împărțirea unui fișier tematic, listează referințele care ajung la o secțiune mutată prin vechiul ei loc (următoarea ordonare propune să le îndrepte spre fișierul nou) și fișierele din afara bazei de cunoștințe care numesc un fișier împărțit, cum ar fi o comandă sau un agent, de verificat manual.

**`tidy`** lucrează pe constatările ultimei analize. Dacă analiza este mai veche decât ultima modificare a bazei de cunoștințe, cere întâi o analiză.
- Modelul propune o modificare pentru fiecare constatare: textul vechi exact, textul nou, felul și de ce.
- **Nu inventează niciodată** o regulă, nu slăbește un „trebuie” și nu scoate o decizie a unei persoane sau o linie „won't do”. O decizie de design rămâne chiar și unde o execută codul. O contradicție este listată pentru tine, niciodată rezolvată. Unde una dintre laturile ei este linia de învățare a politicii, rândul `Învățare` al paginii o rezolvă cu o apăsare.
- **Poate păstra o constatare așa cum este,** cu motivul ei: de exemplu, două intrări de aceeași formă care consemnează lucruri diferite. `tidy write` o înregistrează, iar analiza o lasă deoparte până când textul ei se schimbă.
- Primești o listă numerotată. `tidy write`, cu numerele de păstrat (niciunul: toate), sau `► scrie`, le aplică: o copie de siguranță, fiecare modificare doar unde textul ei vechi apare exact o dată, reluarea jurnalului (modificările aplicate textului vechi trebuie să dea exact textul nou), garda și un jurnal al modificărilor (`AI/.kb/changes-<time>.md`).

**`tidy full`** este trecerea atentă peste fiecare linie a fiecărui fișier, doar la cerere: un subagent pe fișier, cu aceleași reguli și o verificare în plus, că fiecare linie veche este fie păstrată, fie justificată de o modificare.
- **Când merită:** doar după o refacere mare, cum ar fi multe documente unite, prima ordonare a unui proiect vechi sau o împărțire mare. Pe o bază de cunoștințe ținută la zi de mână câștigă puțin: în măsurătoarea noastră a făcut una cu 0.6% mai mică, iar valoarea ei au fost câteva corecturi, una dintre ele o eroare reală pe care analiza nu o văzuse.
- **Ce costă:** cam $3–6 pentru o bază de cunoștințe de 115 KB, mai mult pentru una mai mare. Peste 200 KB se oprește întâi cu estimarea, iar `tidy full go` (sau `► pornește` pe pagină) o rulează.
- **La ce să fii atent:** citește lista numerotată înainte s-o aprobi. Rescrie text, iar contradicțiile le decizi tu.

**Ce nu face:** nu face un arbore (fiecare fișier tematic rămâne la un singur nivel sub harta nucleului), nu face commit și nu rulează singur: nicio opțiune nu îl pornește. Trecerea completă doar reformulează: nu împarte nimic.

## Dovezi pentru reguli

O regulă despre o comandă sau despre mediu poate fi verificată față de ce fac sesiunile tale. Învățarea dă unei astfel de reguli un **detector**, iar analiza numără, în sesiunile tale, cât de des a apărut regula, a ținut sau a fost contrazisă.

- **Un detector** își numește regula (fișierul și primele cuvinte ale regulii, așa cum stau acolo) și trei tipare:
  - `scope`, pe comenzi: când contează regula (`pytest`);
  - `confirm`, pe o astfel de comandă și ieșirea ei: regula a ținut (`python -m pytest` și testele lui au trecut);
  - `contradict`, opțional: regula nu a ținut, de pildă calea pe care o avertizează s-a dovedit funcțională. Eșecul care a învățat regula o confirmă, deci nu este niciodată contradict.
- **Se ia doar pe dovezi.** Scriptul învățării păstrează un detector doar unde `confirm` a ținut în cel puțin două dintre cele mai noi sesiuni ale proiectului și numește singur acele sesiuni. Un tipar trebuie să se compileze, să rămână sub 200 de caractere și să nu conțină un grup repetat cu o repetiție în interior (care ar putea rula la nesfârșit). Un detector care nu trece aceste verificări este lăsat deoparte, iar regula rămâne așa cum e scrisă.
- **Odată luat, este fix.** Mai târziu se poate schimba doar `contradict`-ul lui: o corectură poate doar să scoată o regulă din dovezi, niciodată s-o inventeze. Un detector nou cere un id nou.
- **Analiza îl numără**, cu scriptul, peste cele mai noi 30 de sesiuni interactive: o secțiune **Dovezi pentru reguli** în raportul ei, un tabel al regulilor cu în câte sesiuni a apărut, a ținut și a fost contrazisă fiecare, și regulile care nu au apărut niciodată. O regulă contrazisă mai recent decât a ținut ultima dată este o constatare, de la 10 sesiuni: poate fi depășită. Verdictul nu depinde de ea.
- **Panoul** o arată sub `Ultima analiză`: `reguli  12 urmărite · ▲ 1 contrazisă`.
- **Detectoarele sunt locale,** în `AI/.kb/detectors.json`, lângă starea celorlalte unelte. Modul model al analizei (fără Node) nu numără niciunul.

## Cele două setări ale politicii

Politica (`AI/README.md`) aparține proiectului. Spune:
- ce merită scris și unde se duce;
- ce formă are o intrare: regula sau faptul, de ce și de unde știm (măsurat, citit sau dedus);
- să corectezi înainte să adaugi;
- cum se scrie.

Două dintre liniile ei sunt setări pe care le citesc uneltele:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Modul de învățare** este `writes on its own` sau `proposes first`.
- **Limitele de dimensiune:**
  - **Valorile implicite sunt 15 KB pentru nucleu și 25 KB pentru un fișier tematic.** Sunt valori de apreciere, nu măsurători.
  - **Un proiect mare, bine organizat, poate avea nevoie de un nucleu mai mare pentru totdeauna.** Analiza spune atunci „lasă-l așa, peste limită” și propune o valoare nouă.
  - **Fără linie, valorile implicite se aplică.** `► Init` adaugă linia lângă textul existent.
- **Schimbarea lor:**
  - Pagina schimbă oricare setare la o apăsare și face întâi o copie de siguranță a politicii.
  - Limitele de dimensiune se schimbă în pași de 5 KB, între 5–100 KB pentru nucleu și 10–100 KB pentru un fișier tematic.
  - Sau editezi linia manual.
- **Ambele linii sunt recunoscute doar în engleză, așa cum sunt scrise mai sus.** Într-o bază de cunoștințe scrisă în altă limbă, aceste două linii rămân în engleză.

## Pagina din panou

`t` deschide pagina optimizărilor, un rând pentru fiecare mod de a cheltui mai puțini tokeni. Rândul ei `Bază de cunoștințe` deschide această pagină. `h` arată ajutorul propriu al paginii.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Pagina bazei de cunoștințe în Forge HUD: o analiză rapidă așteaptă tura, rulează, iar verdictul trece din fă ordine manual în lasă-l așa"></p>

| Rând | Ce arată |
|---|---|
| `Mereu încărcat` | Fișierele nucleului, dimensiunea lor și o estimare a tokenilor lor. Sub el, `▲ peste limita de dimensiune de 15 KB` când nucleul depășește limita. |
| `Fișiere tematice` | Câte sunt, unde și dimensiunea lor. `▲ 1 peste 25 KB` când un fișier depășește limita; un fișier pe care un plan l-a păstrat întreg nu se numără până nu crește cu o zecime. |
| `Ultima analiză` | Verdictul cu semnul lui și când a rulat. Sub el, economia estimată, `automat · ≈$0.31` când modul a pornit singur analiza, și [dovezile pentru reguli](#dovezi-pentru-reguli) (`reguli  12 urmărite · ▲ 1 contrazisă`) unde învățarea a scris detectoare. O contradicție apare sub el ca `▲ 1 contradicție · decizi tu`; unde una dintre laturi este linia de învățare a politicii, un rând spune că rândul `Învățare` o rezolvă cu o apăsare. Cât timp rămâne o contradicție, verdictul nu este niciodată marcat ca făcut. |
| `Modificat după` | Fișierele editate de când a fost înregistrată baza de cunoștințe, și cele noi (`+AI/x.md`). `▲ o secțiune nouă la final: …` când nucleul a crescut la final, ceea ce nu este locul cunoștințelor noi. |
| `Analiză  ► rapidă  ► completă` | Rulează analiza. |
| `Învățare  ► acum  ► propune` | Rulează învățarea. `► acum` scrie sau listează, după modul proiectului. Sub el este ultima intrare a jurnalului de învățare (`ultima dată: ✓ 3 intrări`, sau `ultima dată: nimic păstrat`). |
| `► Init` | Rulează init-ul. Lângă el, `✓ cadrul este complet`, sau ce îi lipsește cadrului (`lipsește: politica, …`). Un nucleu fără regula de învățare o spune cu albastru sub el: Claude învață atunci doar la cerere, iar `► Init` adaugă regula. |
| `► scrie` | Apare când `► Init` sau `► propune` s-a încheiat în această sesiune și aprobă ce a propus. |
| `Optimizare  ► plan  ► ordonează  ► tot` | Rulează optimizatorul: un plan care împarte nucleul și fișierele tematice peste limita lor, o ordonare după ultima analiză sau trecerea completă, care doar reformulează. Sub el, estimarea trecerii complete după dimensiunea bazei de cunoștințe și ultimul pas (`ultima dată: ▲ plan: împarte · 89.5 KB → 10.3 KB · ≈ +50%`, `ultima dată: ▲ plan: împarte 5 fișiere tematice în 7`, `ultima dată: ✓ modificări scrise: 2`, `ultima dată: ▲ 31 rămân așa, de aprobat`, `ultima dată: nimic de corectat · decizi 1 conflict`). Butoanele lui așteaptă o primă analiză. |
| `► scrie`, `► pornește` (Optimizare) | Aprobarea pe care o așteaptă ultimul pas al optimizatorului: `► scrie` după un plan care spune împarte, o listă de modificări sau constatări păstrate așa cum sunt; `► pornește` pentru trecerea completă oprită la estimare. Pulsează. |
| `Învățare  ● scrie singură  ○ propune întâi` | Modul de învățare. O apăsare schimbă linia politicii. Se arată după ce proiectul are o politică. |
| `Limita de dimensiune a nucleului  − 15 KB +` | Limita de dimensiune a nucleului. O apăsare schimbă linia politicii. Estompat și fără buton cât timp politica nu are o astfel de linie. |
| `Limita unui fișier tematic  − 25 KB +` | La fel, pentru un fișier tematic. |

- **Apăsarea butonului unui skill:**
  - Cât timp Claude lucrează, rândul arată `‖ în coadă`.
  - Când începe rularea, rândul arată un spinner până apare rezultatul ei.
- **Semnele:**
  - ce se poate apăsa este cyan;
  - `●` marchează valoarea în uz, iar `○` o altă valoare;
  - `▲` înseamnă că ceva cere o privire.
- **Sub fiecare skill** o linie spune ce face cu fișierele: `doar citește: …` (Analiză), `scrie în AGENTS.md sau AI/; ► propune întreabă întâi` (Învățare), `împarte ce e peste limită sau ordonează; ► scrie` și `► tot: doar reformulează · ≈ $… · rar merită` (Optimizare), `propune, scrie după ► scrie; nu suprascrie nimic` (Init).
- **Ce pulsează**, câte unul pe rând: `► scrie` sau `► pornește` ale optimizatorului cât ultimul lui pas te așteaptă; altfel `► plan` la un verdict „împarte-l”, `► ordonează` la „fă ordine” (dacă nu au rămas doar contradicții, pe care doar tu le poți rezolva), apoi `► plan` unde un fișier tematic depășește limita lui de dimensiune. Odată ce optimizatorul a răspuns analizei, nu mai pulsează până la următoarea analiză. Cât rulează tura lui Claude, nimic nu pulsează: o apăsare doar ar aștepta la coadă. `► tot` nu pulsează niciodată: rar merită.
- **Până când baza de cunoștințe este configurată** (un nucleu cu o politică), un bloc `Primii pași` ține locul skill-urilor:
  - pași numerotați: `► Init`, apoi Analiza, Învățarea și Optimizarea, estompate și marcate `după Init`, fără buton până când init-ul a scris cadrul;
  - pasul de făcut pulsează, iar un indiciu în cuvinte de lângă el o spune: `← începe aici` lângă `► Init`, apoi `← când Claude a propus` lângă `► scrie`;
  - sub `► Init`, ce îi lipsește cadrului (`lipsește: …`); un proiect fără nicio bază de cunoștințe spune „Încă nu se încarcă nimic în fiecare sesiune.” deasupra blocului;
  - modul de învățare și limitele de dimensiune apar după ce init-ul a scris politica.
  - Tastat, fiecare skill rulează în continuare: blocul doar ghidează.
  - Odată ce cadrul este configurat, pagina se arată întreagă, iar `► rapidă` pulsează cu `← apoi: un prim verdict` până la prima analiză.
  - Cu opțiunea Mișcare oprită nimic nu pulsează; indiciile rămân.

**Opțiunile ei** stau la baza paginii. Se găsesc și în `/config`, ca „Bază de cunoștințe: …”.

| Opțiune | Implicit | |
|---|---|---|
| Analiză cu | `script` | Cum numără analiza când o pornește un buton: `script` (Node; exact, mai puțini tokeni) sau `model` (fără Node; mai mulți tokeni, mai puțin exact). `oprit` nu arată cifre în timp real pe pagină, doar pe cele ale ultimului raport, și nu rulează nicio automatizare. |
| Automatizare | pornit | Renumără cifrele paginii o dată când pornește o sesiune, după o tură care a editat un fișier al bazei de cunoștințe și la temporizatorul ei. O problemă pune un `▲` galben lângă `t`. Doar citește fișiere și nu costă tokeni. |
| Temporizator | 10 minute | Cu automatizarea pornită, renumără și la fiecare atâtea minute (0, 5, 10 sau 30), ca să se vadă și o modificare făcută în alt editor. |
| Analiză automată | oprit | Cu automatizarea pornită, când găsește o problemă nouă, modul pornește singur `► rapidă`. O face o dată pentru fiecare stare a bazei de cunoștințe, când Claude e inactiv. **Costă tokeni**: cam $0.2–0.6 pe Claude Opus 5.5 la prețurile API. |
| Învață singur | oprit | După ce conversația e compactată, modul pornește învățarea la sfârșitul turei, o dată la o compactare. **Costă tokeni.** Cât timp e oprită, un `▲` după o compactare spune că ar putea merita rularea învățării. |

## Siguranță

- **O copie de siguranță înainte de fiecare scriere.** Init-ul, învățarea, optimizatorul și cele două setări ale paginii fac întâi o copie a fișierelor pe care le vor schimba, în `AI/.kb/backup-<time>/`. Fișierele de instrucțiuni sunt adesea necomise sau ignorate, deci nu te poți baza pe git ca să le aducă înapoi. O rulare care nu a schimbat nimic își șterge copia.
- **O gardă după fiecare scriere.** Init-ul și învățarea compară liniile fișierelor înainte și după.
  - **Pentru init, acestea sunt erori:**
    - o linie scoasă sau înlocuită (o linie mutată în alt fișier este în regulă);
    - un substituent lăsat în text;
    - un fișier tematic lipsă din hartă;
    - un cadru căruia îi lipsește o parte.
  - **Pentru învățare, acestea sunt erori:**
    - o decizie a unei persoane scoasă;
    - un fișier tematic fără rând în hartă.
  - **O corectură este permisă** și listată pentru jurnal.
  - **Împărțirea optimizatorului** este ținută ca init-ul (o linie se poate muta, niciodată pierdută), iar ordonarea lui ca învățarea. La o eroare, își anulează singur scrierea.
  - **Ce se întâmplă cu o eroare:** skill-ul o repară din copia de siguranță și rulează garda din nou.
- **Permisiuni înguste.** Fiecare skill poate scrie doar aceste fișiere:
  - analiza: `AI/.kb/`;
  - init-ul și învățarea: `CLAUDE.md`, `AGENTS.md` și `AI/`;
  - iar init-ul și `.gitignore`, pe lângă acestea;
  - optimizatorul: `AI/.kb/` (răspunsurile lui); scriptul lui schimbă baza de cunoștințe doar într-un pas `write` pe care l-ai cerut.
  - Orice altceva nu este pre-aprobat: i se aplică regulile obișnuite de permisiuni ale Claude Code.
- **Pagina scrie un singur fișier:** cele două linii ale politicii, la o apăsare, după o copie de siguranță.
- **Niciodată:** un commit, un push, o schimbare a codului sau o rulare de build ori de test.

## Cerințe

- **Claude Code 2.1.328 sau mai nou**, cu modul instalat.
- **Node.js 22.18 sau mai nou** pentru scripturile skill-urilor, care rulează TypeScript direct. Fără el:
  - analiza oferă modul ei model;
  - init-ul și învățarea merg mai departe fără script. Tot fac întâi o copie de siguranță a fiecărui fișier, dar nu există gardă și nici stare înregistrată, și o spun.
- Skill-urile sunt skill-uri obișnuite de agent. GitHub Copilot CLI le-a încărcat într-un test, dar este susținut doar Claude Code.

## Cost și date

- **O rulare este o tură obișnuită a sesiunii tale, pe modelul ei.** Costă tokeni la prețurile API sau se numără în limitele de utilizare ale planului pe un abonament.
- **Cât au costat rulările în testele noastre.** Sunt exemple măsurate, nu promisiuni: noiembrie 2026, Claude Opus 5.5, prețuri API, câteva proiecte.
  - un init: $0.6–1.0;
  - o învățare: $0.25–0.8;
  - o analiză rapidă: $0.2–0.6;
  - un plan al optimizatorului: $0.6–0.75; o ordonare: cam $0.25; un pas `write`: $0.15–0.45 (tura; mutarea însăși este un script);
  - o trecere completă: cam $3–6 pentru 115 KB.
- **Automatizarea și temporizatorul ei doar citesc fișiere și nu costă tokeni.** Doar Analiza automată și Învață singur pornesc rulări singure, iar ambele sunt oprite implicit.
- **Ce se citește:**
  - fișierele proiectului;
  - pentru învățare și economia estimată, transcrierile locale ale Claude Code pentru acest proiect (`~/.claude/projects/<project>/`);
  - pentru planul optimizatorului, textul celor mai noi cereri din acele transcrieri (cel mult 30, fiecare tăiată la 400 de caractere), ca eșantion. Ajunge la modelul sesiunii tale ca orice fișier citit de Claude; raportul lui conține doar numărători.
- **Ce pleacă de pe calculatorul tău:** nimic în afară de apelurile proprii ale sesiunii tale Claude Code către model. Vezi [PRIVACY.md](../PRIVACY.md).

## Ce nu este încă

- **Balanța optimizatorului este o estimare.** Cele 4 ture la o citire au fost calibrate pe două proiecte, iar eșantionul lui este aprecierea modelului despre ce fișiere ar citi fiecare sarcină. După o împărțire, secțiunea „Topic file reads” a analizei arată citirile reale.
- **Un fișier tematic se împarte doar la titlurile lui.** O secțiune peste limita de dimensiune fără subsecțiuni nu poate fi împărțită și este păstrată întreagă; gruparea ei manuală sub subsecțiuni îi permite unui plan ulterior s-o împartă.
- **Împărțirea unui fișier tematic servește mai mult limitei lui de dimensiune decât tokenilor.** Un fișier tematic se plătește doar când o sarcină îl citește, așa că estimarea lui este orientativă: la al doilea proiect al nostru, estimarea fiecărei împărțiri propuse a fost o mică pierdere.
- **Pragurile și limitele de dimensiune implicite sunt valori de apreciere.** Vin de la câteva proiecte, de la unul gol până la unul al cărui nucleu crescuse peste 50 KB.
- **Partea de model a unei analize poate diferi de la o rulare la alta.** Partea scriptului este exactă.
