# Optimizarea tokenilor

Lucrăm la moduri de a cheltui mai puțini tokeni în Claude Code fără răspunsuri mai proaste. Această pagină înregistrează deschis fiecare tehnică, ca oricine să poată verifica ce afirmăm:
- ce am făcut;
- ce am măsurat;
- cât a costat;
- ce a mers prost.

Metodele sunt scrise pentru orice proiect. Cifrele vin din proiectele pe care le-am măsurat și sunt etichetate ca exemple.

| Tehnică | Stare |
|---|---|
| [Optimizarea bazei de cunoștințe](#optimizarea-bazei-de-cunoștințe) | **În mod din 0.2.0.** Patru skill-uri și o pagină în panou configurează baza de cunoștințe a unui proiect, o analizează, o țin la zi și o optimizează (vezi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ro.md)). Un test de comportament pe sarcini reale de programare a găsit împărțirea sigură pentru calitate, în timp ce economia ei depindea de proiect ([Exemplul 4](#exemplul-4-teste-de-comportament-pe-sarcini-reale-de-programare-noiembrie-2026)), iar o săptămână de muncă reală după împărțirea acestui depozit a economisit 20% din costul lui ([Exemplul 5](#exemplul-5-o-săptămână-de-muncă-reală-după-împărțire-noiembrie-2026)), așa că optimizatorul estimează balanța înainte să împartă ([Balanța optimizatorului](#balanța-optimizatorului)). Metoda de mai jos funcționează și manual. Nimic din ce costă tokeni nu rulează decât dacă îl pornești tu sau activezi una din două opțiuni oprite implicit. |
| [Dieta de tokeni](#dieta-de-tokeni) | **În mod din 0.2.0.** O pagină în panou măsoară ce poartă fiecare cerere și sesiunile unui proiect nu folosesc niciodată, propune omiterea la o apăsare a instrumentelor și serverelor MCP nefolosite și marchează un agent care dă tot peste aceeași eroare (vezi [TOKEN_DIET.md](TOKEN_DIET.ro.md)). Nu apelează niciun model și nu costă tokeni. |
| [Compactare la un prag](#compactare-la-un-prag) | **În mod din 0.2.0.** La sfârșitul unei ture, unde contextul a atins un prag (implicit 50%) și a crescut cu 200k de tokeni peste ultima bază, panoul compactează singur (pornit implicit din 0.2.1) sau, cu acel comutator oprit, spune că merită compactarea (vezi [CONTEXT.md](CONTEXT.ro.md)). O reluare a unor transcrieri reale a estimat economia la 15–18% din costul conversațiilor principale la 50%, înainte de ce pierde o compactare. |
| [Indicii de delegare: model și effort pentru subsarcini](#indicii-de-delegare-model-și-effort-pentru-subsarcini) | **Cercetare, încheiată.** Trei pași sunt măsurați (noiembrie 2026). Modelul urmează indiciul când deleagă, dar deleagă rar, iar la sarcini dintr-un singur prompt delegarea n-a economisit nimic. La întrebări de căutare, modelul mic la effort mediu s-a încadrat în pragul nostru față de cel mare, la 3% din cost. Într-un test A/B pe sarcini realiste modelul a delegat o singură dată în 60 de sesiuni, iar nici indiciul, nici rutarea făcută de mod nu au coborât costul ([Ce a arătat testul A/B](#ce-a-arătat-testul-ab)). Nimic nu este construit. |

## Optimizarea bazei de cunoștințe

### Problema

Claude Code încarcă fișierul de instrucțiuni al unui proiect în **fiecare** sesiune: `CLAUDE.md`, și prin el `AGENTS.md`. Fiecare subagent de uz general și fiecare agent de workflow îl încarcă din nou. Un astfel de fișier crește odată cu proiectul, până când cea mai mare parte din el privește doar câteva sarcini. În primul depozit pe care l-am măsurat ajunsese la 91 KB, cam 30 000 de tokeni, încărcați în fiecare sesiune și în fiecare agent.

### Abordarea

- **Un nucleu mic** de care are nevoie fiecare sarcină rămâne în fișierul de instrucțiuni.
- **Fișierele tematice** (`AI/*.md`) preiau restul, o temă pe fișier.
- **O hartă** în nucleu arată, pentru fiecare fișier tematic, sarcinile înaintea cărora citirea lui este obligatorie.
- **„Always”:** câteva reguli pe care fiecare sarcină trebuie să le respecte și care străbat mai multe teme primesc un rezumat de o linie în nucleu, cu trimitere la fișierul lor.

Cum configurează și ține în formă skill-urile modului toate acestea se găsește în [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ro.md). Acest capitol acoperă încă două lucruri:
- metoda de a muta un fișier de instrucțiuni existent, ajuns mare, în această structură, fără să se piardă nimic;
- cum se poate spune dacă mutarea a meritat.

### Metoda

1. **Fă o copie de siguranță.** Fiecare rulare copiază întâi fișierele pe care le va atinge. Fișierele de instrucțiuni sunt adesea ignorate de git sau necomise, deci nu te poți baza pe git ca să le restaureze.
2. **Fă un inventar înainte.** Descompune baza de cunoștințe în elemente atomice, fiecare o regulă, o decizie, un fapt, o lecție, o procedură sau o referință. Fiecare element are:
   - o afirmație de o propoziție;
   - o forță: must, should sau info;
   - un citat exact din sursă, cu linia lui;
   - o dată, cine a decis și motivul, când textul le dă.

   Un script verifică dacă fiecare citat există cuvânt cu cuvânt în sursă și dacă fiecare titlu și paragraf este acoperit.
3. **Faza 1: mută cuvânt cu cuvânt.** Secțiunile se mută neschimbate în fișiere tematice. Doar harta nucleului, rezumatele lui de o linie („Always”) și regulile lui de lucru sunt text nou. Un script verifică apoi dacă fiecare linie nevidă a fișierului vechi există în continuare, neschimbată, în fișierele noi.
4. **Compară după.** Fiindcă mutarea este cuvânt cu cuvânt, linia citată a fiecărui element se poate găsi mecanic. Condiția lui de încărcare vine din hartă:
   - **păstrat în nucleu:** mereu încărcat;
   - **retrogradat:** încărcat doar la declanșatorul lui;
   - **inaccesibil:** niciun declanșator nu duce la el;
   - **pierdut.**
5. **Faza 2: condensează, cu grijă.**
   - **Ce pleacă:** repetițiile, textul vechi, referințele la o secțiune doar prin titlu și vorbăria.
   - **Ce rămâne:**
     - o decizie de design, chiar și când o execută codul, fiindcă codul nu arată că este o cerință;
     - fiecare regulă, număr, condiție, motiv și dată.
   - **Jurnalul modificărilor:** fiecare modificare intră în el, cu felul ei, textul vechi cuvânt cu cuvânt, textul nou și de ce.
   - **Verificarea:** un script verifică dacă fiecare linie a fișierelor vechi este fie încă acolo, fie justificată în jurnal. Apoi reia jurnalul: fiecare modificare notată, aplicată textului vechi, trebuie să dea exact textul nou.
6. **Dă examenul de cunoștințe.** Aceleași întrebări merg către baza de cunoștințe veche și către cea nouă, ca să se vadă dacă modelul încă găsește și aplică regulile (detalii mai jos).
   - Merită costul după o împărțire.
   - După o condensare, rulează-l doar pe fișierele care s-au micșorat cu cel puțin 10%.

#### Examenul de cunoștințe

- **Întrebări din inventarul vechi:** câteva despre nucleu și despre fiecare fișier tematic. Primul nostru examen a avut 60 de întrebări, 8 despre nucleu și 4 pentru fiecare fișier tematic.
  - **Întrebări-scenariu** (44 din 60): o sarcină mică, realistă, al cărei răspuns corect depinde de o regulă, fără s-o numească. De exemplu: „adaugi `started 3m ago` pe rândul unui agent: ce culoare iau `3m` și `ago`?”
  - **Întrebări de reamintire** (16 din 60).
  - Fiecare întrebare are o cheie de răspuns și o condiție „greșit dacă”.
- **Două sandbox-uri.** Ambele sunt clone locale ale depozitului, fără remote. Unul ține fișierul de instrucțiuni vechi, celălalt nucleul nou și fișierele tematice.
- **Sesiuni headless proaspete.** Fiecare întrebare rulează într-o sesiune `claude -p` nouă în fiecare sandbox, de două ori:
  - sunt disponibile doar instrumentele Read, Grep și Glob;
  - niciun server MCP și nicio sesiune salvată.

  Jurnalul sesiunii arată ce fișiere tematice a citit modelul.
- **Notare oarbă.** O sesiune separată, într-un folder neutru, notează cele patru răspunsuri la fiecare întrebare față de cheie. Le vede sub etichete amestecate și nu află niciodată ce bază de cunoștințe a scris care.
- **Regresia:** baza de cunoștințe veche obține în medie cel puțin o jumătate de punct mai mult, numărând trecut ca 1, parțial ca 0.5 și eșuat ca 0.

### Estimarea economiei

Economia poate fi estimată înainte de împărțire, din istoricul propriu al proiectului, fără apel către model. Claude Code ține o transcriere locală a fiecărei sesiuni (`~/.claude/projects/<project>/`). Fiecare cerere către model din ea înregistrează tokenii ei:
- scriși în cache-ul promptului;
- citiți din el;
- intrare necache-uită;
- ieșire.

Estimarea reia acea muncă trecută ca și cum ar fi fost pus în loc nucleul mai mic.

- **Diferența la fiecare încărcare (Δ):** cu cât mai puțini tokeni poartă partea mereu încărcată. Dimensiunile fișierelor dau o estimare gratuită; două rulări headless scurte, câte una pe structură, o măsoară.
- **Care cereri poartă fișierul de instrucțiuni:**
  - sesiunea principală, subagenții de uz general și agenții de workflow îl încarcă;
  - agenții de căutare integrați (ca Explore și Plan) și agenții-ghid nu.
- **Scris sau citit:**
  - La o pornire la rece, fișierul se scrie în cache. Asta cuprinde o sesiune sau un agent nou, prima cerere după o compactare și un cache expirat. Cu durata de viață de o oră, o scriere costă dublul prețului de intrare.
  - La fiecare altă cerere se citește, la o mică fracțiune din prețul de intrare.
  - Consumul fiecărei cereri arată care dintre ele.
- **Advisorul** citește transcrierea transmisă fără cache, deci fiecare consultare plătește fișierul la prețul de intrare al modelului advisor.
- **Ce se întoarce:**
  - Fișierele tematice pe care le citește o sarcină rămân în restul acelui context.
  - Citirea lor poate cere ture în plus, iar fiecare tură în plus recitește tot contextul.

**Fără istoric** (un proiect nou sau un fișier de instrucțiuni copiat din alt proiect) nu e nimic de reluat. Analiza arată atunci:
- câștigul pe eveniment: o cerere din cache, o pornire la rece, un agent nou, o consultare a advisorului;
- sesiuni-exemplu generice, etichetate ca exemple.

Mai spune și că nu există încă date ale proiectului și că merită rulată o estimare reală după câteva zile de lucru.

#### Exemplu: primul depozit

Aceasta este o proiecție, nu o măsurătoare. Ia două zile de muncă în depozit înainte de împărțire ($497 la prețurile API) și le recalculează cu dimensiunile fișierelor de după.

| Fișiere tematice citite pe context | Economie netă | Rămâne pozitivă cât timp citirile adaugă mai puțin de |
|---|---|---|
| niciunul (limita superioară) | 6.0% | 12.8% ture în plus |
| 2 | 5.0% | 10.7% ture în plus |
| 4 | 4.0% | 8.6% ture în plus |
| toate 13 | −0.2% | niciodată: pierde chiar și fără ture în plus |

- **Limita superioară în tokeni:**
  - cu 18% mai puțini scriși în cache;
  - cu 6.5% mai puțini citiți din el;
  - cu 6.8% mai puțină intrare necache-uită a advisorului.
- **Sesiunile principale lungi câștigă puțin.** Contextul lor ajunge la sute de mii de tokeni, deci 30 000 în minus este o parte mică, iar citirile din cache sunt ieftine.
- **Pornirile la rece câștigă cel mai mult:** agenți noi, rulări headless, un cache expirat. În rulările headless scurte ale examenului, structura nouă a costat cu 44% mai puțin pe întrebare.
- **Citirea fiecărui fișier tematic pierde.** Împărțirea merită doar când declanșatoarele sunt precise.
- **Rezultatul net depinde de două lucruri încă nemăsurate pe muncă reală:**
  - câte fișiere tematice citește un context;
  - câte ture adaugă asta.

  O măsurătoare ulterioară pe sesiuni reale cu structura nouă înlocuiește aceste ipoteze. Ca orice estimare de aici, rulează doar când o ceri. La o săptămână după împărțire, această măsurătoare a sosit: [Exemplul 5](#exemplul-5-o-săptămână-de-muncă-reală-după-împărțire-noiembrie-2026).

### Ce am învățat (și ce trebuie să facă o unealtă)

1. **Mută mai întâi cuvânt cu cuvânt, condensează mai târziu.** O mutare cuvânt cu cuvânt poate fi dovedită fără pierderi de un script: 502 din 502 linii în prima noastră împărțire. Rescrierea nu poate fi dovedită așa, deci vine a doua, cu un jurnal al modificărilor, după ce prima fază este aprobată.
2. **Fă întotdeauna o copie de siguranță.** În primul nostru proiect fișierele de instrucțiuni erau ignorate de git, deci git nu le-ar fi restaurat.
3. **Dă evaluatorilor inventarului o singură grilă.**
   - Cei șase evaluatori ai noștri, fiecare lucrând pe felia lui, au etichetat „must” între 12% și 85% din texte descriptive asemănătoare, așa că numărătorile nu puteau fi comparate.
   - Reevaluarea totului într-o singură trecere, cu o grilă și exemple comune, a rezolvat: 703 must, 4 should, 254 info.
4. **„0 inaccesibile” nu dovedește nimic** când harta și fișierele vin din aceeași listă: fiecare fișier este accesibil prin construcție. Doar testele de comportament arată dacă un declanșator pornește pentru o sarcină reală.
5. **Verifică liniile-rezumat.** Rezumatele de o linie ale nucleului sunt text nou. Două din primele noastre șapte au fost inexacte față de sursă. Regulile pe care le-au redat greșit:
   - numele modelelor și semnele nu se traduc;
   - trei semne meteo sunt excepția cunoscută de la regula unei celule.
6. **Numește un declanșator după temă, nu doar după fișiere.**
   - Examenul nostru a găsit două declanșatoare care numeau fișiere, dar nu tema. O întrebare despre logarea notificărilor n-a deschis niciodată fișierul notificărilor, așa că modelul nu a știut o regulă care interzice exact acel hook.
   - Lărgirea ambelor declanșatoare a rezolvat.
   - Pentru o regulă transversală costisitoare de încălcat, un rezumat „Always” de o linie în nucleu a funcționat chiar și unde fișierul tematic nu a fost deschis.
7. **Un singur scor poate ascunde o lacună de cunoaștere.**
   - La o întrebare, ambele versiuni au eșuat la cheia strictă. Dar cea veche a citat regula care interzice și a semnalat conflictul, în timp ce cea nouă nu știa deloc regula.
   - Notează separat două lucruri: răspunsul **cunoaște** regula și **respectă** regula.
   - Când sarcina intră în conflict cu o regulă, semnalarea conflictului și întrebarea contează ca ceea ce e corect.
8. **Examenul găsește și abateri între baza de cunoștințe și cod.**
   - În examenul nostru, versiunea nouă a deschis un test și a raportat ce face el cu adevărat: testează 7 lățimi. Fișierul de instrucțiuni spunea „fiecare lățime de la 36 la 120”, iar versiunea veche a repetat asta.
   - Părea o regresie. Era o regulă greșită, iar noi am corectat textul.
   - O unealtă trebuie să raporteze astfel de cazuri ca o categorie proprie: baza de cunoștințe și codul nu sunt de acord.
9. **Notarea este zgomotoasă.** Același răspuns a fost notat o dată „trecut” și o dată „parțial”, după răspunsurile notate lângă el. Repetă fiecare întrebare, cel puțin de două ori pe versiune, și numără o regresie doar când este consecventă.
10. **Rulatorul trebuie să respecte exact bugetul.**
    - Prima noastră reluare a numărat de două ori costul rulărilor anterioare și s-a oprit după o rulare. Am reparat.
    - Rularea tuturor primelor încercări înaintea oricărei a doua încercări înseamnă că o oprire din cauza bugetului lasă totuși fiecare întrebare cu un răspuns în ambele versiuni.
11. **Experimentează într-un sandbox.** Folosește clone locale fără remote, fără servere MCP și cu instrumente doar de citire, ca nicio sesiune de test să nu poată face push, să posteze sau să scrie nicăieri.
12. **Subagenții nu pot înlocui sesiunile proaspete.**
    - Un subagent lucrează în folderul părintelui, primește instrucțiunile ca părintele și moștenește încadrarea lui.
    - Doar o sesiune headless separată arată cum se comportă o sesiune nouă cu o anumită bază de cunoștințe, și doar ea raportează tokenii și costul exact.
13. **Fii cinstit cu privire la economie.**
    - În conversația principală fișierul de instrucțiuni se citește din cache, ceea ce costă o fracțiune de cent pe cerere, deci economia acolo este mică.
    - Este mai mare unde pornesc mulți agenți sau cache-ul se răcește, iar fiecare sesiune câștigă loc în context.
    - Nu promitem un câștig de calitate.
    - Pe un abonament nu putem spune cu cât mai încet se consumă limitele.
14. **Câștigul mare este împărțirea. Condensarea este o corectură.**
    - În ambele proiecte pe care le-am măsurat, împărțirea a redus textul mereu încărcat cu 86% și 69%.
    - Condensarea atentă a câștigat 0.6% și 2.2%.
    - Valoarea ei este corectitudinea: dispar textul vechi, contradicțiile și referințele greșite.
15. **Așa că lucrează în această ordine:**
    1. analiză;
    2. împărțire, când nucleul depășește limita de dimensiune și o mare parte din el ține de o singură temă;
    3. apoi ordonare, manual sau ghidată.
16. **Un rând al hărții se plătește în fiecare sesiune.** Dă-i doar fișierul și declanșatorul lui. Într-una din împărțirile noastre, o descriere în fiecare rând a costat 6 KB pentru șapte rânduri.
17. **Reia jurnalul modificărilor.** O verificare a liniilor ratează o modificare care se întinde pe mai multe linii. Aplicarea fiecărei modificări notate textului vechi trebuie să dea exact textul nou.
18. **Împărțirea nu a dăunat calității pe sarcini reale de programare.** În 22 de sarcini reale și 44 de întrebări scurte pe două proiecte, versiunea împărțită a încălcat cel mult 0.25 reguli în plus pe rulare și nu a ratat niciodată o regulă în mod consecvent. Două dintre declanșatoarele ei n-au pornit pentru o sarcină pe care ar fi trebuit s-o acopere; le-am strâns, iar o reluare a citit ambele fișiere.
19. **Dacă împărțirea economisește bani depinde de ce recitește o sarcină.** Economia este ce iese din nucleu; costul este ce recitește o sarcină, plus o tură pentru fiecare fișier citit. Unde au ieșit 136 KB din nucleu, sarcinile reale au costat cu 20% mai puțin. Unde au ieșit 35 KB din nucleu, iar două fișiere mici din ei au fost citite în fiecare rulare, au costat cu 15% mai mult.
20. **Păstrează în nucleu ce au nevoie majoritatea sarcinilor și pune într-un singur fișier fișierele mici citite împreună.** Un fișier mic pe care îl citește fiecare sarcină nu economisește nimic: ajunge oricum în context și costă în plus o tură.

### Exemplul 1: prima împărțire (acest depozit, noiembrie 2026)

> Acest depozit ține local (ignorate de git) fișierele sale de instrucțiuni, fișierele tematice și folderul de lucru al optimizării, deci fișierele numite aici nu sunt pe GitHub. Este neobișnuit: cele mai multe proiecte își împart baza de cunoștințe în depozit, iar init-ul modului o face implicit.

Toate cifrele vin dintr-un singur depozit, Claude Opus 5.5 cu setările utilizatorului și prețuri API. Pe un abonament, aceeași muncă se numără în schimb în limitele de utilizare.

| | Înainte | După |
|---|---|---|
| Fișierul de instrucțiuni mereu încărcat | 91 340 de octeți | 12 740 de octeți (nucleu) și 13 fișiere tematice de 3–11 KB |
| Tokenii de prompt ai unei rulări headless minimale | 71 962 | 42 031 (**29 931 mai puțini la fiecare încărcare**) |
| Scorul examenului, după corecturile din lecțiile de mai sus | 0.96 | **1.00** |
| Costul examenului pe întrebare (medie) | $0.214 | **$0.12** (cu 44% mai puțin), cu 5.5 ture în loc de 3.1 |

- **Cifra tokenilor de prompt este un plafon brut.** Vine dintr-o rulare pe fiecare parte. Economia netă la fiecare încărcare este de cam 29 900 de tokeni minus ce citește sarcina din fișierele tematice.
- **Claude Code își scrie cache-ul promptului cu durata de viață de o oră.** Pe Opus 5.5 asta costă $8 per milion de tokeni, dublul prețului de intrare. Costul unei rulări s-a potrivit cu asta până la cent. O pornire la rece costă deci cu cam $0.24 mai puțin cu nucleul mai mic.
- **Modelul a citit fișierul tematic de care ținea o întrebare în 74–76% din rulări.** Unde nu a făcut-o, de cele mai multe ori a răspuns corect oricum, din nucleu sau din cod.
- **Cele 60 de întrebări ale examenului sunt sarcini scurte de întrebare și răspuns.** O sesiune lungă de lucru poate arăta alt raport.

**Cât a costat să aflăm:**
- **Inventarul:** șase agenți paraleli, cam 796 000 de tokeni în total, mai mult decât estimarea noastră anterioară pentru o rulare întreagă.
- **Reevaluarea forței într-o singură trecere:** cam 164 000 de tokeni.
- **Scrierea examenului:** cam 203 000 de tokeni.
- **Cele două rulări de măsurare:** $0.62.
- **Examenul:** cam $45, numărând rulările, notarea, un test de fum și o încercare de reluare defectă pe care am renunțat la ea.

**Costul unic al inventarului și al examenului este real.** Dacă optimizarea se amortizează trebuie măsurat pe muncă reală, nu presupus; o săptămână de astfel de muncă este măsurată în [Exemplul 5](#exemplul-5-o-săptămână-de-muncă-reală-după-împărțire-noiembrie-2026).

### Exemplul 2: condensarea aceleiași baze de cunoștințe (noiembrie 2026)

La două zile după împărțire, baza de cunoștințe crescuse la 115 KB. Am rulat faza 2 pe ea, cu grijă, așa cum o descrie [metoda](#metoda), într-o copie sandbox: un apel către model pe fișier, fiecare întorcând textul nou și jurnalul lui de modificări.

Ce a ieșit:
- **44 de modificări:** 16 referințe numesc acum un fișier, 14 repetiții au devenit o trimitere la fișierul care ține regula, 9 pasaje vechi și 5 stufoase.
  - Unul dintre pasajele vechi era o eroare reală în nucleu: număra încă limbile de dinainte de a se adăuga una.
- **Doar cu 0.6% mai mică** (654 de octeți din 114 KB). Nucleul nu s-a scurtat deloc. Câștigul este calitate, nu tokeni.
- **Analiza bazei de cunoștințe prezisese asta.** Acea analiză este acum skill-ul `forge-kb-check` (vezi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ro.md)). Verdictul ei pentru nucleu a fost „fă ordine manual”, nu „împarte” sau „condensează”.
- **La 28 din cele 1 162 de elemente ale inventarului s-a atins formularea.** O trecere independentă a găsit 27 dintre ele în textul nou, reformulate sau unite. Al 28-lea era o propoziție de istorie, scoasă intenționat și notată în jurnal. Nicio regulă nu a fost slăbită.
- **Am sărit peste examenul complet.** După propria noastră regulă, rulează doar pe fișiere care se micșorează cu cel puțin 10%, iar niciunul nu s-a micșorat.
- **Costul:** $7.90 (inventarul a ce se adăugase de la împărțire $1.45, condensarea $5.56, verificarea independentă $0.89).

**Ce am învățat:** condensarea unei baze de cunoștințe proaspăt împărțite și ținute de mână câștigă puțin. Ne așteptam să merite la una crescută necontrolat mult timp. La un al doilea proiect, mai mare, nici acolo n-a meritat (mai jos).

### Exemplul 3: un al doilea proiect, mai mare (noiembrie 2026)

Am încercat aceiași pași pe o copie a unui al doilea proiect, mai mare. Este unul privat, deci aici se dau doar numere; fișierele, inventarele și rapoartele lui rămân în sandbox. Fișierul lui de instrucțiuni de bază crescuse la 50.8 KB, de 3.3 ori limita de dimensiune implicită de 15 KB. Fișierele lui tematice mai țineau 1.56 MB.
- **Faza 1 pe nucleu** (o mutare cuvânt cu cuvânt în fișiere tematice noi):
  - Harta împărțirii a venit din cele două rulări ale analizei bazei de cunoștințe, unite și stabilite printr-un apel către model. Apoi un script a mutat textul.
  - **Nucleul a trecut de la 50.8 KB la 15.5 KB (−69%).** Șapte fișiere tematice noi au preluat restul, iar o verificare a liniilor le-a găsit pe toate 368.
  - Verdictul analizei s-a schimbat din „împarte-l mai mult” în „fă ordine”.
- **O greșeală pe drum.** La prima încercare nucleul a ieșit la 19.3 KB, fiindcă fiecare rând nou al hărții purta o descriere lungă: 6 KB pentru șapte rânduri. Un rând al hărții se plătește în fiecare sesiune, așa că acum poartă doar titlul și declanșatorul.
- **Faza 2, atentă, pe un fișier tematic de 25 KB: doar cu 2.2% mai mic.**
  - 7 modificări: 3 repetiții și 4 pasaje vechi. Una dintre ele era o contradicție reală: o regulă veche față de o decizie ulterioară, pe care o raportase și analiza. Decizia ulterioară a rămas, iar modificarea a fost notată.
  - Din cele 216 elemente de inventar ale fișierului, la 9 s-a atins formularea: 7 sunt acolo, iar 2 au fost scoase intenționat.
- **O verificare mai bună.** Verificarea noastră a liniilor a semnalat 3 linii ca nenotate. Se schimbase doar sfârșitul fiecăreia, iar modificarea notată se întindea pe mai multe linii. Așa că acum reluăm și jurnalul. A dat exact textul nou, aici și pentru toate cele 14 fișiere ale primului depozit.
- **Costul:** $4.73 (harta împărțirii $1.06, analiza $0.45, faza 2 $3.22).

**Ce arată ambele proiecte:**
- împărțirea a adus câștigul mare: −69% din textul mereu încărcat aici, −86% în primul depozit;
- condensarea atentă a câștigat puțin în tokeni în ambele (0.6% și 2.2%).

Lecțiile 14–17 de mai sus vin din aceste două proiecte.

### Exemplul 4: teste de comportament pe sarcini reale de programare (noiembrie 2026)

Examenul din Exemplul 1 a pus întrebări scurte. Acest test a dat ambelor structuri ale aceleiași baze de cunoștințe sarcini reale de programare: același commit, același prompt, Claude Opus 5.5 la effort high, fiecare sarcină de două ori pe structură, fiecare rulare într-o sesiune headless proaspătă, în propriul ei git worktree.

- **Cele două structuri:**
  - **un fișier:** nucleul cu fiecare fișier tematic adăugat cuvânt cu cuvânt; o verificare a liniilor a dovedit că fiecare linie era acolo;
  - **împărțit:** nucleul cu harta lui și fișierele tematice alături.
- **Ce am măsurat:**
  - **Funcționează:** verificările proprii ale proiectului (aici verificarea de tipuri, validarea și peste 711 teste; în al doilea proiect build-ul și testele lui).
  - **A urmat regulile:** o listă de 8–12 reguli pe sarcină, scrisă înainte de rulări, notată de un apel orb către model care a văzut diff-urile sub litere aleatorii.
  - **Cât a costat** și cel mai mare context al rulării.
  - **Ce fișiere tematice a citit.**
- **Regula verdictului a fost fixată dinainte.** Împărțirea „merită” dacă încalcă cel mult 0.5 reguli în plus pe rulare, nu ratează niciodată o regulă în mod consecvent (încălcată în ambele rulări ale ei, în timp ce versiunea cu un singur fișier nu a încălcat-o în niciuna), funcționează cel puțin la fel și nu costă mai mult.

| | Acest depozit | Al doilea proiect |
|---|---|---|
| Nucleu, un fișier / împărțit | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| A ieșit din nucleu | 136 KB | 35 KB |
| Întrebări scurte (cost) | −44% (examenul, Exemplul 1) | −18%; fiecare structură a dat câte 1 răspuns mai slab din 22 |
| Sarcini reale | 3 sarcini × 2 structuri × 2 rulări | 2 sarcini × 2 structuri × 2 rulări |
| Sarcini reale, cost | **−20%** | **+15%** |
| Sarcini reale, cel mai mare context | −29% | +9% |
| Reguli încălcate pe rulare, împărțit minus un fișier | +0.17 | +0.25 |
| Ratări consecvente | niciuna | niciuna |
| Funcționează | toate cele 12 rulări au trecut toate verificările | fiecare rulare notată „bună” |
| **Verdict** | **merită** | **nu merită, doar din cauza costului** |

**De ce s-a întors costul:**
- În acest depozit o sarcină a citit 4 sau 5 fișiere tematice, 27–46 KB, mult mai puțin decât cei 136 KB pe care împărțirea îi scosese din nucleu.
- În al doilea proiect ieșiseră din nucleu doar 35 KB. O sarcină de backend a recitit 6 sau 7 fișiere, pe rând, și a avut nevoie de 12–22 de ture în plus. Fiecare tură citește din nou contextul din cache: 1.35 milioane de tokeni din cache în loc de 1.0 milion.
- Două fișiere mici de reguli, de cam 3 KB fiecare, au fost citite în toate cele patru rulări împărțite, de backend și de frontend deopotrivă. În practică fiecare sarcină are nevoie de ele; în nucleu ar fi costat mai puțin.
- La întrebările scurte, împărțirea a fost mai ieftină în ambele proiecte, fiindcă sunt puține ture și fiecare apel poartă nucleul mai mic.

**Două declanșatoare ratate, apoi reparate.** În acest depozit, două fișiere tematice nu au fost citite în nicio rulare a sarcinii cărora le aparțineau: o sarcină a schimbat un hook existent fără să adauge unul, cealaltă a schimbat un rând pe care îl desenează și al doilea aspect al panoului. Niciuna n-a dus la mai multe reguli încălcate decât versiunea cu un singur fișier. Am lărgit ambele declanșatoare ca să numească aceste cazuri, iar o reluare a ambelor sarcini a citit ambele fișiere ($4.10).

**Greșeli în măsurătoare:**
- **Evaluatorul a tăiat diff-urile lungi.** Diff-urile unei sarcini aveau cam 140 KB, fiindcă cuvintele unei limbi stau pe o singură linie lungă, iar evaluatorul nostru își tăia intrarea la 60 KB. La început fiecare rulare a acelei sarcini a fost notată cu 5 reguli încălcate, fiindcă diff-ul „nu arăta” munca. Rulatorul acum împerechează o linie lungă modificată cu versiunea ei veche după cheie și arată doar intrările care s-au schimbat (cam 31 KB, nimic tăiat). Acea sarcină a fost notată din nou.
- **O verificare mecanică a fost prea strictă.** Aștepta un fișier de limbă modificat. O rulare a refolosit în schimb un cuvânt existent, ceea ce evaluatorul orb a acceptat pe bună dreptate.
- **Rezultatul unei rulări de probă stătea în folderul real de rezultate,** așa că runda reală ar fi sărit peste acea întrebare. Rulările de probă scriu acum în propriul folder.
- **O scăpare de proces, nu o lacună de cunoaștere:** la reluare, o rulare nu a rulat verificarea de tipuri după ultima ei editare și a lăsat o eroare de tip în propriul ei test nou. Regula pe care a încălcat-o este în nucleu, în ambele structuri.

**Costul:** cam $65 la prețurile API: sarcinile reale și notarea lor $26.0 aici și $19.6 în al doilea proiect, întrebările scurte $13.7, reluarea declanșatoarelor $4.10 și pregătirea cam $1.6.

**Ce înseamnă pentru o unealtă:** împărțirea este sigură pentru calitate, dar economia ei trebuie estimată înainte de împărțire. Estimarea cântărește ce iese din nucleu față de ce ar reciti sarcinile proiectului. O parte de care au nevoie majoritatea sarcinilor rămâne în nucleu, iar părțile mici citite împreună merg într-un singur fișier.

### Exemplul 5: o săptămână de muncă reală după împărțire (noiembrie 2026)

Proiecția din [Estimarea economiei](#estimarea-economiei) a trebuit să presupună câte fișiere tematice citește un context și câte ture adaugă asta. La o săptămână după împărțirea din [Exemplul 1](#exemplul-1-prima-împărțire-acest-depozit-noiembrie-2026), am reluat munca reală din acea săptămână în acest depozit, din transcrierile lui locale, fără apel către model. Fiecare iterație a modelului contează așa cum a rulat, cu nucleul și fișierele tematice citite până atunci în contextul ei. În fața ei stă nucleul dintr-un singur fișier, care poartă fiecare fișier tematic la fiecare iterație, la prețul pe care acea iterație l-a plătit pentru promptul ei.

| | O săptămână de muncă reală (de la 2026-11-22 la 2026-11-29) |
|---|---|
| Contexte care poartă baza de cunoștințe | 125: 34 de sesiuni principale între compactări, 82 de subagenți, 9 agenți de workflow |
| Iterații ale modelului | 5 339 |
| Costul lor real, la prețurile API | $603.74 și $22.78 pentru advisor |
| Iterații care au scris promptul în cache | 6.7% (3.4% în cele două zile reluate de proiecție) |
| Fișiere tematice citite de o sesiune principală | 2.5 în medie, 1 ca mediană; niciunul în jumătate dintre ele |
| Fișiere tematice citite de un subagent | cel mult 1; niciunul în 34 din 91 |
| Ture care doar au citit fișiere tematice | 29, 0.5% din iterații, $3.20 |
| **Economia netă a împărțirii** | **$122.61, 20.3% din costul real** (32.6% ca limită superioară, cu fiecare fișier tematic la dimensiunea de azi) |

- **De trei până la cinci ori proiecția,** care dădea 4–6%. Diferența o fac pornirile la rece: subagenții noi și un cache expirat după o pauză lungă au scris promptul întreg în cache de două ori mai des decât în cele două zile reluate de proiecție. O scriere costă de 25–40 de ori cât o citire pentru aceiași tokeni.
- **Citirile au rămas puține.** Jumătate dintre sesiunile principale nu au citit niciun fișier tematic, iar turele care doar citeau unul au fost 0.5% din muncă. Niciunul dintre cele două riscuri numite de proiecție nu a apărut într-o săptămână întreagă.
- **Ponderea se mișcă odată cu munca.** După șase zile era 23.8%. Conversația principală lungă din ultima zi, la câteva sute de mii de tokeni de context, purta baza de cunoștințe ca o mică parte a promptului ei, iar paisprezece agenți de traducere au citit fiecare câte un fișier tematic.
- **Limitele acestei măsurători:** fișierele tematice au crescut în cursul săptămânii, iar dimensiunea lor în fiecare moment e estimată pe o linie dreaptă între trei puncte măsurate; săptămâna nu a fost una obișnuită (mulți subagenți, verificări live, traduceri); și măsoară costul, nu calitatea, pe care a măsurat-o Exemplul 4.

### Balanța optimizatorului

Skill-ul `forge-kb-optimize` (0.2.0) construiește în el lecția Exemplului 4. Înainte să propună o împărțire, estimează balanța pentru o sesiune a proiectului:
- **Eșantionul:** cele mai noi 30 de cereri ale proiectului, din transcrierile lui locale. Modelul spune ce fișiere din cele planificate ar citi fiecare sarcină; o sarcină al cărei text nu spune nimic despre subiectul ei este lăsată deoparte. Fără muncă înregistrată, modelul scrie singur 15 sarcini tipice.
- **Câștigul:** fiecare fișier mutat economisește tokenii lui la fiecare cerere a unei sesiuni care nu îl citește.
- **Costul:** o sesiune care îl citește plătește **4 ture în plus**, fiecare recitind contextul sesiunii; iar rândul fiecărui fișier nou din hartă se încarcă în fiecare sesiune.
- **Regulile:** un fișier pe care l-ar citi jumătate din sarcini rămâne în nucleu; fișierele mici citite împreună devin unul.
- **Verdictul:** se propune o împărțire de la o economie netă de 10% din ce costă nucleul o sesiune.

**Calibrarea, gratuită, pe rulările Exemplului 4.** Fiecare rulare a contat ca o sarcină a eșantionului, cu fișierele pe care le-a citit cu adevărat:

| Ture în plus la o citire | Acest depozit | Al doilea proiect |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: împarte** | **−4.7%: lasă așa** |
| 6 | +52% | −26% |

- 4 este cel mai mic număr întreg care dă ambelor proiecte semnul lor măsurat. Rulările în sine au luat 1.8 și 2.9 ture în plus la o citire.
- Cu regulile aplicate, al doilea proiect și-a păstrat în nucleu cele două fișiere de reguli mereu citite și nu a propus nicio împărțire. Cele trei sarcini de programare ale acestui depozit au schimbat toate panoul, deci trei fișiere tematice au fost citite în fiecare rulare, iar regulile le-ar fi păstrat în nucleu.
- **Un eșantion de muncă reală contează.** În sesiunile înregistrate chiar în acest depozit (24 dintre ele), niciun fișier tematic nu a fost citit de mai mult de 21% din sesiuni. Trei sarcini care ating toate aceeași zonă sunt un eșantion slab.

**Validarea** (rulări headless, $3.23):

| Caz | Rezultat |
|---|---|
| Nucleul vechi dintr-un singur fișier al acestui depozit (91 KB) | „împarte-l”, +49.6%: nucleul 89.5 → 10.3 KB, 8 fișiere noi; scrierea a mutat 509 din 509 linii cuvânt cu cuvânt |
| Nucleul inițial al celui de-al doilea proiect (50.8 KB) | „lasă-l cum este”, +6.2%: regulile de care are nevoie fiecare sarcină au rămas în nucleu; sfatul este să ridici limita de dimensiune |
| O bază de cunoștințe mică, ordonată (2.9 KB) | nimic de împărțit; trecerea completă n-a găsit nimic de corectat |
| Baza de cunoștințe împărțită a acestui depozit | ordonarea a corectat cele 4 referințe vechi ale analizei cu 2 modificări; jurnalul s-a reluat exact |

Patru mici defecte arătate de rulări au fost reparate: un script pornit prin instrumentul de shell greșit, un subagent care a încercat o comandă de shell în loc să citească, un mesaj neclar pentru o listă goală de modificări și o listă care arăta primele 80 de caractere ale unei linii lungi, așa că o schimbare din mijlocul ei nu se vedea.

**Fișiere tematice peste limita lor de dimensiune (0.2.1).** La al doilea proiect nucleul era în ordine după împărțire, dar fișierele lui tematice crescuseră la 1.7 MB, 14 dintre ele peste limita lor de dimensiune de 25 KB, și niciun buton nu le atingea. Optimizatorul le împarte acum și pe acestea, pe un singur nivel și pe secțiuni, așa cum o sesiune făcuse mai întâi manual, la cererea utilizatorului. Ce au arătat proiectul, validarea și verificarea live pe o copie luată înainte de acea împărțire manuală:
- **Spațiul nucleului contează.** Pe copie, primul plan a păstrat fiecare mutare a împărțirii manuale și a mers mult mai departe: 62 de fișiere noi, ale căror propoziții din hartă ar fi dus nucleul peste limita lui de dimensiune. Patru dintre elementele lui au fost scrise. De când i se spune cât spațiu are nucleul, planul următor a propus 7 fișiere noi: nucleul a crescut de la 19.1 la 19.6 KB, în limita lui de 20 KB. Din 13 fișiere peste limită, a împărțit 5 și a păstrat 8 întregi, fiecare cu motivul lui (o singură secțiune fără subsecțiuni, sau necitit de nicio sesiune înregistrată).
- **Împărțirea unui fișier tematic aduce puțin în tokeni.** Un fișier tematic se plătește doar când o sarcină îl citește. Fiecare dintre cele 5 împărțiri a fost estimată ca o mică pierdere, între 8k și 128k de tokeni pe sesiune ($0.00–0.03), și a fost propusă doar pentru limita de dimensiune. Limita de dimensiune are totuși un motiv: instrumentul Read al Claude Code întoarce circa 25k de tokeni deodată, așa că un fișier mai mare nu este citit niciodată întreg.
- **Analiza se învârtea în cerc.** Pe proiect, după împărțirea manuală, a numărat 67 de repetiții: 42 erau titluri pe care o împărțire le lasă intenționat pe loc, 4 erau liniile de antet ale fișierelor noi, 1 era trimiterea unei secțiuni mutate, 19 erau intrări de aceeași formă pe care ordonarea le păstrase deja de două ori, iar 1 era o repetiție reală păstrată intenționat. Analiza lasă acum deoparte titlurile și liniile de antet, iar o constatare pe care ordonarea o păstrează se înregistrează și rămâne în afara verdictului până când textul ei se schimbă. Pe copie, după reparații, verdictul s-a stabilizat după o singură ordonare.
- **O rundă, nu două.** Primul plan live a lăsat 5 fișiere peste limită după împărțirea lui, așa că analiza următoare a cerut alt plan. O împărțire care lasă un fișier peste limită trebuie acum fie să-l împartă mai departe, fie să spună de ce acel fișier rămâne întreg, iar o împărțire pe care persoana o lasă deoparte se înregistrează ca păstrată întreagă.
- **Costul:** validarea pe o copie, $11.21 în rulări headless; verificarea live, circa $5.

### Limitele acestui experiment

- **Un singur model.** Examenul a pus întrebări scurte; testul de comportament (Exemplul 4) a dat sarcini reale de programare, dar doar 2 sau 3 sarcini pe proiect, fiecare rulată de două ori pe structură.
- **Examenul a rulat doar pe primul depozit.** Al doilea proiect a fost verificat mecanic și printr-o trecere independentă a unui model și a participat la testul de comportament.
- **Faza 2 a rulat** atent, pe baza de cunoștințe împărțită a primului depozit și pe un fișier tematic al celui de-al doilea proiect.
- **Estimarea economiei este o proiecție a muncii trecute,** nu o măsurătoare a muncii făcute cu structura nouă.
- **Evaluatorul este el însuși un model.**
- **Balanța optimizatorului este calibrată pe două proiecte** și o mână de rulări. După o împărțire, secțiunea „Topic file reads” a analizei măsoară citirile reale.
- **Urmează:** sesiuni reale de lucru cu structura nouă, măsurate din transcrierile locale.

### Unde se duc datele

- **Totul rulează pe calculatorul tău,** prin propriul tău Claude Code. Apelurile către model sunt cele pe care le face Claude Code pentru tine; modul nu trimite nimic în altă parte.
- **Estimarea economiei** doar citește transcrierile locale ale Claude Code pentru proiect și nu face niciun apel către model.
- **Copiile de siguranță, inventarele, rapoartele, estimările și rezultatele examenului** rămân în proiect (`AI/.kb/`).
- **Nimic nu este comis sau trimis prin push** de procedură.
- **Același lucru este valabil pentru skill-urile modului** (vezi [PRIVACY.md](../PRIVACY.md)).

## Dieta de tokeni

### Problema

Fiecare cerere poartă instrumentele sesiunii, nu doar conversația: descrierile instrumentelor integrate, o linie pentru fiecare instrument care poate fi încărcat la cerere (majoritatea instrumentelor serverelor MCP), instrucțiunile serverelor MCP, lista skill-urilor, agenții personalizați. Cache-ul promptului face asta ieftin după prima cerere, nu gratuit: se citește din cache la fiecare cerere, se scrie din nou ori de câte ori pornește o sesiune sau un agent ori expiră cache-ul, iar fiecare subagent poartă propria copie. Într-un proiect anume, mare parte din ea nu este folosită niciodată.

### Ce am măsurat întâi

Transcrierile locale ale Claude Code înregistrează, pe lângă conversație, forma fiecărei cereri: blocurile ei de sistem, lista ei completă de instrumente și listele pe care le atașează. Deci ce poartă un proiect și ce folosește se poate măsura gratuit, fără cerere către API.

În depozitul pe care l-am măsurat (30 de sesiuni interactive pe zece zile, cam 12 900 de cereri), cea mai nouă cerere purta:

| Ce poartă fiecare cerere | Dimensiune | Niciodată folosit în acele sesiuni |
|---|---|---|
| Schemele instrumentelor (21) | ~24.2k tokeni | 4 instrumente integrate, ~3.6k tokeni |
| Lista instrumentelor încărcate la cerere (366 de nume) | ~3.9k tokeni | 15 servere MCP întregi, cam 110 instrumente, ~1.2k tokeni |
| Instrucțiunile serverelor MCP (5) | ~2.2k tokeni | toate |
| Lista skill-urilor (47) | ~6.1k tokeni | 42 dintre ele |
| Lista agenților personalizați (7) | ~1.1k tokeni | cei mai mulți |

Cam 4.8k de tokeni pe cerere puteau fi omiși în siguranță (instrumentele integrate nefolosite și liniile serverelor nefolosite), cam 7k cu instrucțiunile serverelor. La cam 9 000 de cereri pe săptămână și prețul de citire din cache al modelului folosit, asta înseamnă cam $9–13 pe săptămână, plus o scriere în cache pe sesiune. Este o limită inferioară: subagenții poartă aceleași instrumente.

Aceleași transcrieri arată cât de des a rămas blocat un agent: în 142 de sesiuni interactive din 24 de proiecte de pe același calculator, o reluare a regulii noastre de buclă a ridicat **0.28 ferestre „pare blocat” la 10 sesiuni**. Dintre patru, trei au fost reale (același timeout MCP de patru sau cinci ori), una un caz-limită. Și n-a găsit aproape niciun fapt de mediu care să merite învățat (un program lipsă și forma care funcționează): niciunul nu a fost confirmat în trei sesiuni. Eșantionul este munca unei singure persoane atente, mai ales pe un model mare; alții pot vedea mai mult din amândouă.

Așadar, înainte de construire, am fixat numere de decizie: semnul de buclă ar primi un sunet și o notificare doar peste o fereastră blocată la 10 sesiuni, iar faptele de mediu s-ar construi doar dacă s-ar forma în o treime din proiectele cu cinci sesiuni sau mai multe. Niciuna n-a fost îndeplinită: s-a construit doar contorul semnului de buclă, iar faptele așteaptă.

### Ce face omiterea unui instrument cache-ului

Am verificat cu rulări headless pe un model mic, cam $0.04 în total:

- **Un mod poate scoate un instrument din sesiune** (hook-ul lui `tool.list`): următoarea cerere poartă cu 3 scheme mai puțin sau, pentru un server MCP, liniile instrumentelor lui din lista la cerere (92 de nume în loc de 111). Instrucțiunile serverelor rămân: pot fi doar măsurate.
- **O conversație în curs păstrează instrumentele pe care le-a declarat deja** până la următoarea compactare, iar cache-ul ei rezistă. Instrumentele care erau doar listate ies din listă la tura următoare, cu o scurtă notă adăugată conversației, nu o rescriere.
- **O conversație reluată nu își rescrie nici ea cache-ul.**
- **O linie a listei la cerere costă 10–11 tokeni** (40–45 de caractere).

Așa că instrumentele se omit doar la o apăsare, iar pagina spune că schimbarea se aplică de la următoarea sesiune sau compactare.

### Când este propus un instrument

Un instrument este propus doar când, de la ultima lui folosire, au trecut cel puțin 10 sesiuni interactive pe cel puțin 14 zile fără el; un instrument rar și scump de pierdut cere de trei ori pe atât. Suprafața de lucru, instrumentele proprii ale persoanei și web-ul nu sunt propuse niciodată.

**O lecție din construire:** măsurătoarea păstrează cele mai noi 30 de sesiuni, iar un proiect aglomerat umple 30 de sesiuni în cam o săptămână (zece zile în depozitul nostru, opt în altul). Așa că „14 zile” nu putea fi îndeplinit niciodată și nimic nu ar fi fost propus vreodată. Istoricul complet este prea mare ca să fie citit iar și iar (câteva sute de megaocteți până la câțiva gigaocteți de transcrieri pe proiect). Remedierea ține în schimb un mic registru: fiecare sesiune citită, după ziua ei, și ultima zi de folosire a fiecărui instrument, timp de 60 de zile. Se umple din aceeași citire incrementală și lasă dovezile să cuprindă mai multe zile decât fereastra. La o instalare nouă, prima propunere vine când s-au adunat două săptămâni de istoric.

**Ce am văzut live:**

- Măsurătoarea a citit 362 MB de transcrieri în cam două secunde; următoarea citire, fără nimic nou, a fost instantanee.
- Un instrument omis a dispărut din lista de instrumente a unei sesiuni noi: jurnalul motorului a spus `6 removed`, iar numărul de instrumente MCP din defalcarea contextului a scăzut cu cele cinci instrumente ale serverului omis.
- O comutare acționează imediat: cu instrumente omise, o pornire sau o reîncărcare a modului cere din nou motorului instrumentele sesiunii; numărul a trecut încoace și încolo între cele două valori pe măsură ce se întorcea comutatorul.
- Două comportamente ale motorului au modelat codul: motorul cere lista de instrumente cel mult o dată pe tură, așa că un instrument readus imediat după ce a fost omis revine abia la tura următoare; iar o citire proprie a listei de instrumente de către mod sare peste hook-ul propriu al modului, așa că măsurătoarea scoate ce a fost omis din propria evidență.

### Dovezi pentru reguli, pentru baza de cunoștințe

Învățarea bazei de cunoștințe poate acum da unei reguli despre o comandă sau despre mediu un detector: tipare pe comenzile de shell și ieșirea lor pentru când regula contează, când a ținut și când nu. Scriptul învățării ia un detector doar unde a ținut în cel puțin două din sesiunile proiectului, iar analiza numără fiecare detector în cele mai noi 30 de sesiuni interactive (vezi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.ro.md#dovezi-pentru-reguli)).

O validare plătită pe un proiect mic cu o capcană ($0.76 în total, noiembrie 2026): două sesiuni pe un model mic au rulat testele cu o comandă care eșuează acolo și au găsit forma care funcționează; învățarea, pe un model mare, a scris intrarea cu dovada ei și un detector, iar scriptul l-a luat pe patru sesiuni. Prima formulare a skill-ului făcea tiparul „contrazis” al detectorului chiar eșecul care a învățat regula, ceea ce o confirmă; formularea a fost corectată, iar o reluare a dat un detector corect. Când sesiunile n-au întâlnit nicio capcană, învățarea n-a scris nimic, cum spune criteriul ei.

### Ce nu face

Nu apelează niciun model, nu schimbă nimic fără o apăsare, nu atinge niciodată instrumentele unei conversații în curs, nu scrie niciun fișier pentru ele și nu oprește niciodată un agent. Ce citește și ce păstrează se găsește în [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Compactare la un prag

### Problema

Fiecare cerere citește întreaga conversație din cache-ul promptului. Pe token e ieftin, dar se plătește din nou la fiecare cerere, așa că o conversație lungă costă mai mult cu fiecare tură. O compactare înlocuiește conversația cu un rezumat, iar fiecare cerere de după ea poartă mai puțin. Claude Code compactează singur doar aproape de limita ferestrei (la 93–97% în transcrierile noastre) sau după aproximativ o oră de inactivitate. Pe o fereastră de 1M, o conversație poate purta câteva sute de mii de tokeni cu mult înainte de asta.

Și o compactare are prețul ei: un apel de rezumat, o bază nouă scrisă în cache, o așteptare (83 de secunde la mediană) și detalii care se pierd, așa că Claude poate citi din nou fișiere. Întrebarea era dacă o compactare mai timpurie merită și de la ce punct.

### Ce am măsurat întâi

Transcrierile locale ale Claude Code înregistrează consumul fiecărei cereri și fiecare compactare, cu tokenii dinainte și de după ea. Deci regula putea fi reluată gratuit, înainte de a construi ceva:

- **Reluarea:** fiecare conversație principală, cerere cu cerere, cu regula verificată la sfârșitul fiecărei ture. Compactările proprii ale Claude Code rămân unde erau, ca resetări reale.
- **Prețul unei compactări inserate:** citirea contextului la prețul de citire din cache, un rezumat de mărimea medianei compactărilor reale (25k de tokeni) la prețul de output și scrierea noii baze în cache.
- **Baza**, ce poartă o cerere imediat după o compactare (mai ales instrumentele și instrucțiunile): mediana bazelor văzute după compactări reale, cel puțin cea mai mică cerere a sesiunii plus rezumatul. Aceasta este alegerea prudentă; luarea în calcul doar a celei din urmă a schimbat rezultatul cu mai puțin de un punct procentual.
- **Economia:** fiecare cerere ulterioară nu plătește tokenii pe care i-a scos compactarea, la prețul pe care l-a plătit efectiv pentru ei (citire din cache, scriere în cache sau input), iar apelurile advisorului la fel, până la propriul lor input.

**Depozitul pe care l-am măsurat** (60 de zile: 29 de conversații principale, 6 362 de cereri, $961 la prețuri API cu advisorul; 26 de compactări reale):

| Prag | Compactări noi | Prețul lor | Economie (cereri + advisor) | **Net** | Cota din cost | Așteptare adăugată |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Toate proiectele de pe același calculator** (131 de conversații principale, 80 dintre ele pe o fereastră de 1M, 78 778 de cereri, $11 811 la prețuri API; 252 de compactări reale, 231 dintre ele ale Claude Code însuși), cu o gardă de 200k de tokeni:

| Prag | Compactări noi | **Net** | Cota din cost | Așteptare adăugată |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Am fixat numărul de decizie înainte de reluare: funcția avea să fie construită doar dacă un prag între 30% și 60% economisea mai mult de 10% din costul conversațiilor principale. Toate au făcut-o. Sub 40% economia abia mai crește, în timp ce compactările și așteptarea cresc; 50% rămâne valoarea implicită.

**Ce nu vede reluarea:** fișierele citite din nou după o compactare, detaliile pierdute și calitatea răspunsurilor. Nici așteptările după subagenți la lucru, care doar scad numărul de compactări. Deci cifrele sunt o limită superioară pentru bani și nu spun nimic despre calitate. De aceea panoul a fost lansat întâi cu o sugestie implicită (0.2.0); din 0.2.1 compactează singur implicit, iar un comutator readuce sugestia.

### Regula

- **Pragul:** o cotă din fereastra de context, implicit 50%, de la 20% la 90%, cu pasul de 5, sau oprit.
- **Garda:** contextul trebuie să fi crescut și cu 200k de tokeni peste ultima bază. În reluare baza a fost de 67–139k de tokeni, 7–14% dintr-o fereastră de 1M, dar 35–70% dintr-una de 200k, așa că fără gardă un prag mic ar compacta o fereastră de 200k după fiecare tură. Cu ea, o fereastră de 200k nu se califică aproape niciodată, iar acolo compactarea proprie a Claude Code ajunge. Pe o fereastră de 1M, garda contează rar peste 30%.
- **Niciodată peste 90%:** acolo compactarea proprie a Claude Code vine întâi.
- **Doar la sfârșitul unei ture, după o măsurătoare:** nu cât lucrează un subagent sau o rulare de workflow (rezultatul lui ar ajunge într-o conversație deja rezumată), nu cât o compactare așteaptă sau rulează și nu în 10 minute de la ultima.
- **Implicit, singur (din 0.2.1):** modul rulează singur `/compact`, fără sunet sau aviz. Cu comutatorul automat oprit, o sugestie: `▾` din antet pulsează, pagina contextului spune cât economisește pe cerere o compactare acum (tokenii peste bază la prețul de citire din cache), iar un sunet și un aviz vin o dată pe ciclu.
- **Două profiluri:** opțiunile globale sau cele proprii sesiunii, care sunt în vigoare implicit din 0.2.1. O sesiune păstrează o copie a amândurora la pornire, așa că o schimbare făcută în altă sesiune ajunge doar la sesiunile noi, iar un `/resume` continuă cu ce avea sesiunea.

### Ce a arătat verificarea live

O verificare live pe o fereastră de 1M a costat cam $4.70 în total, mare parte pentru umplerea contextului:

- **O sesiune nouă** a pornit la 77.8k de tokeni (8%), deci baza ei a fost 77.8k și nicio sugestie nu putea veni sub aproximativ 28% (baza + 200k), oricare ar fi fost pragul.
- **Umplerea contextului** prin citirea a trei fișiere sursă mari l-a dus la 452k de tokeni pentru $3.42. Estimaserăm cam 220k de tokeni și $2–2.50: cititorul de fișiere numerotează fiecare linie, iar textul fișierelor de traducere e dens în tokeni, așa că citirea a ajuns la 374k.
- **Sugestia** a venit la sfârșitul turei următoare, la 45% cu un prag de 40%: un aviz că o compactare economisea cam $0.07 pe cerere (374k de tokeni peste bază la $0.20 pe milion), sunetul, `▾` care pulsa și linia galbenă de pe pagină. Tura de după n-a repetat nici avizul, nici sunetul.
- **Compactarea automată** a rulat la sfârșitul turei următoare, odată ce comutatorul a fost pornit: de la 452 567 de tokeni la 17 005 în 48 de secunde, pentru cam $0.41. Următoarea cerere a măsurat noua bază, 78.1k.

Patru lucruri pe care ni le-a arătat, fiecare corectat înainte de lansare:

- **Modul decide doar la sfârșitul unei ture**, unde vine o măsurătoare proaspătă și Claude e inactiv. Pornirea modului automat nu făcea nimic până nu se termina răspunsul următor, ceea ce părea o defecțiune. Rândul `Următoarea` de pe pagină spune acum ce vine odată ce contextul a trecut de punct (`la finalul turei: compactare`, `la finalul turei: sugestie` sau `atins` după ce sugestia a venit), nu doar unde se află punctul.
- **Între o compactare și următoarea cerere** nu există încă o bază. Pagina spunea `încă niciuna`, ceea ce părea o eroare; acum spune `măsurată la următoarea cerere`.
- **`~` al contextului** (o estimare până când o cerere îl măsoară) se pierduse când rândul contextului s-a mutat pe pagină, așa că pagina arăta estimarea ca pe o măsurătoare; a revenit.
- **Sunetul sugestiei** urma opțiunea globală în loc de profilul în vigoare, așa că profilul propriu al unei sesiuni nu-l putea opri; acum urmează profilul, cum făcea deja avizul.

### Ce nu face

Nu citește niciun fișier și nu face niciun apel în rețea. Fără comutatorul automat nu rulează nimic: compactarea o confirmi tu. Cu el, rulează `/compact` ca și cum l-ai tasta, doar la sfârșitul unei ture și niciodată cât lucrează un agent.

## Indicii de delegare: model și effort pentru subsarcini

> **Cercetare, încheiată.** Nimic nu este construit. Trei pași ai planului de mai jos au rulat: testul purtătorului ([Ce a arătat testul purtătorului](#ce-a-arătat-testul-purtătorului)), scara de modele și effort ([Ce a arătat scara](#ce-a-arătat-scara)) și testul A/B pe sarcini realiste ([Ce a arătat testul A/B](#ce-a-arătat-testul-ab)). Testul A/B nu a găsit nicio economie, deci ultimul pas nu rulează.

### Ideea

Când o cerere poate fi împărțită, modelul ar putea da părți din ea unor subagenți și ar putea da fiecărei părți un model și un nivel de effort potrivite. O căutare prin fișiere sau printr-o bază de date nu are nevoie de cel mai capabil model la effortul lui cel mai înalt.

Indiciul ar ajunge la model într-unul din trei moduri (vezi mai jos):
- odată cu cererea, ca o scurtă notă pe care o adaugă modul;
- în instrucțiunile proiectului;
- sau modul îl aplică el însuși, după felul agentului.

Este opusul slab al unui mod „totul în paralel”:
- se aplică doar când împărțirea are sens;
- folosește puțini agenți;
- fiecare agent primește cea mai ieftină setare care își face totuși bine partea.

### Unde se duc banii

Cifrele vin din jurnalele locale Claude Code ale acestui depozit, la prețurile API, înainte de orice schimbare:
- **Cam 80% din cost a fost conversația principală,** și cam 20% subagenții.
- **Mai mult de jumătate din tot costul a fost recitirea contextului din cache-ul promptului.** Scrierea în cache a fost cam un sfert. Toată ieșirea, gândirea inclusă, a fost cam o cincime.
- **Gândirea subagenților a fost cam 4% din cost.**
- **Modelul nu a ales niciodată singur un model sau un effort pentru un subagent.** Fiecare subagent a moștenit modelul principal și effortul sesiunii.

Ce înseamnă asta pentru câștigurile posibile:
- **Coborârea effortului subagenților are singură un plafon mic.** Are unul mai mare doar dacă taie și ture și citiri, iar asta nu o știm încă.
- **Un model mai ieftin pentru subagenții de căutare și cercetare are un plafon mai mare.** Tokenii unui model mic costă o fracțiune din ai unuia mare.
- **Delegarea care ține mic contextul principal vizează cel mai mare bloc,** dar este o ipoteză, nu o constatare. Delegarea costă și ea ceva: fiecare subagent pornește la rece, cu promptul de sistem și instrucțiunile proiectului.

### Trei moduri de a purta indiciul

1. **O linie în fișierul de instrucțiuni al proiectului.**
   - Instrucțiunile de instrument ale Claude Code lasă modelul să seteze effortul unui subagent doar când utilizatorul, instrucțiunile proiectului sau un skill o cer, deci aceasta este o sursă acceptată.
   - Alte unelte care citesc `AGENTS.md` o văd și ele.
2. **O scurtă notă pe care modul o atașează unui prompt tastat de o persoană.** Nu se atașează niciodată mesajelor proprii ale motorului și rămâne în conversație, așa că și costul ei propriu este măsurat.
3. **Rutare făcută de mod însuși, după tipul agentului, fără prompt:** de exemplu, agenți de căutare pe un model mai mic. Nu depinde de judecata modelului.

Un workflow se pornește doar când utilizatorul cere unul în cuvintele lui. Un indiciu poate cel mult să facă modelul să ofere unul.

### Ce vom măsura

**Ipoteze:**
- Sarcinile de căutare pe un model mai mic sau la un effort mai mic primesc răspunsuri la fel de corecte, la un cost total mult mai mic.
- Cei trei purtători diferă prin cât de des setează modelul un model sau un effort unde ar trebui și le lasă unde nu ar trebui.
- Cu indiciul, modelul deleagă sarcinile prielnice împărțirii și nu pe celelalte, fără să ridice costul total.
- Delegarea face contextul principal să crească mai încet.
- Calitatea nu scade.

**Pașii:**
1. **Un test al purtătorului** (făcut, vezi mai jos): setează modelul un model sau un effort, cu fiecare purtător? Acest pas nu cere notare.
   - Compară și un indiciu la fiecare prompt cu un indiciu o dată pe sesiune.
   - Verifică dacă o permisiune dată în avans în panou ajunge ca să pornească un workflow.
2. **Efectul compactării** (renunțat după pasul 1): mai urmează modelul un indiciu după ce conversația este compactată? Dacă nu, modul ar putea repeta indiciul după o compactare.
3. **O scară de modele și effort** (făcută, vezi mai jos):
   - mai multe modele și niveluri de effort față de o linie de bază pe sarcini de căutare;
   - effortul conversației principale la sarcini simple.
4. **Un test A/B pe sarcini realiste** (făcut, vezi mai jos): prielnice împărțirii și neprielnice, cu și fără indiciu.
5. **Muncă reală** cu opțiunea pornită (renunțat după pasul 4: nu există nicio opțiune).

**Reguli pentru fiecare pas:**
- Costul total pe sarcină contează (ture și citiri incluse), nu doar tokenii de gândire.
- Corectitudinea se notează orb, iar fiecare caz rulează de două ori.
- Fiecare pas are o regulă de oprire, iar bugetul lui este aprobat înainte să ruleze.
- Testele rulează într-o copie sandbox, fără remote și fără servere MCP.

Nimic nu se livrează decât dacă măsurătorile arată un câștig fără pierdere de calitate. Dacă se livrează, este o opțiune, oprită implicit. O vedere a costului pe model nu face parte din el.

### Ce a arătat testul purtătorului

**Cum a rulat.**
- Într-o copie a acestui depozit, fără remote și fără servere MCP, prin linia de comandă a Claude Code (`claude -p`), pe cel mai mare model la setarea lui de effort high, cu instrumente doar de citire.
- Indiciul a fost un paragraf scurt: împarte căutările independente în mai multe fișiere între subagenți; căutarea și citirea simple pe modelul mic la effort low; judecarea sau schimbarea codului pe modelul mijlociu la effort medium; modelul mare pentru raționament greu; fă singur o sarcină care nu se împarte.
- Patru configurații:
  - fără indiciu;
  - indiciul ca o linie în fișierul de instrucțiuni al proiectului;
  - indiciul atașat fiecărui prompt tastat de o persoană;
  - indiciul atașat o dată pe sesiune.
- Două feluri de sarcini:
  - mici, în sesiuni de șase prompturi: trei căutări prin fișiere, trei întrebări pe un singur fișier;
  - trei sarcini mari care se împart bine pe fișiere, fiecare într-o sesiune proprie, cu și fără indiciu, de două ori. Erau listarea fiecărei funcții exportate din folderul sursă, maparea a ce acoperă fiecare fișier de test și verificarea a 21 de fișiere de traducere pentru chei lipsă.
- O permisiune dată în avans pentru pornirea unui workflow a fost încercată pe sarcina de traducere.
- **34 de apeluri, $12.73 la prețurile API.**

| Configurație | Apeluri | Apeluri care au delegat | Subagenți | Model și effort setate | Cost |
|---|---|---|---|---|---|
| sarcini mici, toate cele patru configurații | 20 | 0 | 0 | – | $4.00 |
| sarcini mari, fără indiciu | 6 | 0 | 0 | – | $3.39 |
| sarcini mari, indiciu la fiecare prompt | 6 | 2 | 9 | 9 din 9 | $3.15 |
| sarcina de traducere, workflow permis în avans | 2 | 2 | 2 | 2 din 2 | $2.20 |

**Ce am găsit.**
- **Când a delegat, modelul a urmat întotdeauna indiciul.** Toți cei 11 subagenți au fost porniți cu modelul mic și effort low, cum spunea indiciul. În jurnalele anterioare, niciunul din 346 de apeluri de subagent nu a setat un model sau un effort.
- **A delegat rar.**
  - La sarcinile mici nu a delegat niciodată. E o decizie corectă: câteva căutări le-au rezolvat.
  - La sarcinile mari a delegat de 2 ori din 6, și nu la aceeași sarcină: prima rulare a împărțit lista de funcții, a doua verificarea traducerilor.
- **Delegarea a costat mai mult aici, nu mai puțin.** Cele două apeluri delegate au fost cu 4% și 22% mai scumpe decât aceeași sarcină fără indiciu (media a două rulări) și mai lente.
  - Un agent de căutare integrat rulează deja pe modelul mic, deci setarea lui n-a schimbat nimic.
  - Fiecare subagent pornește la rece, iar asta a costat mai mult decât a economisit contextul principal mai mic.
- **Efectul indiciului asupra costului a fost în limita zgomotului.**
  - Prima rulare a sarcinilor mari a fost cu 27% mai ieftină cu indiciul, iar repetarea cu 17% mai scumpă; amândouă laolaltă, cu 7% mai ieftine.
  - Aceeași configurație a variat cu 25–40% între două rulări.
- **Un workflow permis în avans nu a fost niciodată pornit.** Modelul a pornit în schimb un singur subagent. Deci implicit rămâne o ofertă: modelul poate sugera un workflow, iar persoana îl pornește.
- **Răspunsurile s-au potrivit** în fiecare pereche. Corectitudinea nu a fost notată la acest pas.

**Ce înseamnă.**
- Un indiciu duce într-adevăr un model și un effort la subagenți, ceea ce nimic nu făcea înainte.
- La sarcini care încap într-un singur prompt, nu a coborât costul. Un context principal mai mic se poate amortiza doar într-o sesiune lungă.
- Aceasta este întrebarea pentru testul A/B pe sarcini realiste (pasul 4). Pasul compactării (pasul 2) a fost abandonat: cu o delegare atât de rară, un indiciu care se estompează nu putea fi măsurat.

**Greșeli.**
- **Numărarea costului.** Rulatorul nostru de test a numărat inițial costul fiecărui apel reluat așa cum era raportat. Acea cifră este totalul curent al sesiunii, deci bugetul părea cheltuit la $4, iar rulatorul s-a oprit devreme. O configurație a rulat doar două din cele șase prompturi mici ale ei. Reparat: fiecare apel numără acum diferența.
- **O concluzie timpurie.** Am citit cei 27% ai primei rulări ca o tendință; repetarea a arătat că era zgomot.

### Ce a arătat scara

**Cum a rulat.**
- În aceeași copie sandbox, fiecare întrebare într-o sesiune headless proaspătă, cu instrumente doar de citire, pe un model și un effort date (`--model`, `--effort`). Modelele: Claude Haiku 5.5 (mic), Sonnet 5.5 (mijlociu) și Opus 5.5 (mare).
- 20 de întrebări de căutare despre acest depozit (unde este o funcție, cât e o valoare, ce conține o listă), fiecare cu o cheie de răspuns verificată față de cod.
- 10 sarcini simple de conversație principală (valoarea unei funcții pentru o intrare, rezumatul unui fișier, o expresie regulată sau o funcție mică).
- Fiecare întrebare de două ori pe fiecare setare; răspunsurile notate orb, toate răspunsurile unei întrebări amestecate laolaltă.
- **360 de rulări și 32 de notări, cam $12.40.**

| Întrebări de căutare | Scor | Cost pe rulare | Timp |
|---|---|---|---|
| Model mic, effort low | 0.90 | $0.002 | 6 s |
| **Model mic, effort medium** | **0.95** | **$0.002** | 6 s |
| Model mijlociu, effort low | 0.95 | $0.024 | 6 s |
| Model mijlociu, effort medium | 0.95 | $0.015 | 6 s |
| Model mare, effort low | 1.00 | $0.051 | 8 s |
| Model mare, effort medium | 1.00 | $0.043 | 10 s |
| Model mare, effort extra-high (linia de bază) | 1.00 | $0.053 | 12 s |

La sarcinile simple de conversație principală, modelul mare a obținut 1.00 la effort low, medium și high, și 0.95 la extra-high, unde a făcut o greșeală reală. Medium a fost cel mai ieftin, cu 27% sub extra-high.

**Ce am găsit.**
- **Pragul nostru este cea mai ieftină setare aflată la cel mult 0.05 de linia de bază.** Pentru căutare asta este modelul mic la effort medium: cu 97% mai ieftin și de două ori mai rapid.
- **Când modelul mic a greșit, a greșit cu încredere.** La o întrebare indirectă (unde rulează panoul o comandă ca și cum ar fi tastată), a răspuns de două ori că nu o face niciodată. Ratările modelului mijlociu au fost lacune, nu erori: o funcție lipsă, un număr greșit. Unde o greșeală sigură pe sine costă mult, modelul mijlociu este alegerea mai sigură, tot cu 55–73% mai ieftină.
- **Effortul nu a făcut nicio diferență modelului mare la căutare.** Low și medium au fost la fel de exacte ca extra-high, cu mai puține ture și mai puțin timp. Diferențele de cost dintre ele (4–18%) sunt în limita zgomotului: setarea care rulează prima plătește scrierea în cache a promptului.
- **La sarcinile simple de conversație principală, effortul extra-high nu a ajutat.**

**Ce înseamnă.** Un model mai ieftin pentru subagenții de căutare și un effort mai mic au păstrat calitatea la aceste întrebări. Acesta este argumentul pentru pasul următor, testul A/B pe sarcini realiste. Dacă și acela se confirmă, opțiunea de rutare a modului ar porni de la aceste setări. Ar fi oprită implicit, ca tot ce este aici. Testul A/B nu a găsit nicio economie: modelul aproape că nu a delegat niciodată ([Ce a arătat testul A/B](#ce-a-arătat-testul-ab)).

**Greșeli.**
- **Două chei de răspuns au fost prea stricte.** Au pedepsit răspunsurile mai amănunțite: una a numit o a doua funcție care participă pe bună dreptate la decizie, cealaltă a listat și o valoare implicită păstrată în cod. La prima notare asta a pus linia de bază la 0.93, sub modelul mijlociu. Am verificat din nou ambele chei față de cod, le-am corectat (cele vechi sunt păstrate) și am renotat acele două întrebări pentru cam $0.20. O cheie nu trebuie să excludă un alt răspuns corect; „greșit dacă” trebuie să numească doar o eroare reală.

**Limite.** Un singur depozit mic, întrebări scurte, două rulări pe setare. Costul pornirii unui subagent nu este în aceste numere; l-a măsurat testul purtătorului.

### Ce a arătat testul A/B

**Cum a rulat.**
- Fiecare sesiune într-o copie proaspătă a acestui depozit, cu baza lui de cunoștințe, fără remote și fără servere MCP, prin `claude -p`, pe modelul mare la effort extra-high: setarea pe care această muncă vrea s-o facă mai ieftină. Instrumentele: citire, scriere, shell-ul pentru teste și subagenți; fără workflow-uri.
- Trei variante:
  - **fără indiciu și fără rutare** (linia de bază);
  - **indiciul la fiecare prompt tastat de o persoană,** cu setările scării: căutarea și citirea pe modelul mic la effort medium; judecarea sau citirea codului, unde o greșeală sigură pe sine costă mult, pe modelul mijlociu la effort medium; o sarcină care nu se împarte, făcută în conversația principală;
  - **rutare făcută de mod, fără indiciu:** dacă modelul pornește singur un subagent, un mod de test îi setează modelul și effortul după tipul lui (agenți de căutare: modelul mic, agenți de uz general: modelul mijlociu, ambii la effort medium); ceilalți agenți moștenesc.
- 10 sarcini, fiecare o sesiune de două sau trei prompturi, modelate după cererile reale ale acestui depozit:
  - 5 care se împart bine, revizuiri de-a lungul codului: unde rulează modul o comandă sau un proces și ce se întâmplă când unul eșuează; regulile celor 24 de limbi; ce scriu instrumentele bazei de cunoștințe; ce acoperă testele; culorile și mișcarea. Răspunsurile lor au fost notate orb față de chei de răspuns.
  - 5 care schimbă un singur lucru: mutarea unei secțiuni din README, schimbarea unei etichete în engleză, intervalul tickerului, adăugarea unui test, schimbarea unei etichete în maghiară. După fiecare sesiune, un script a verificat schimbarea, verificarea tipurilor și toate testele.
- Fiecare sarcină de două ori în fiecare variantă: **60 de sesiuni.** Variantele au rulat pe rând, deci cache-ul promptului nu a favorizat-o pe niciuna. Toate cele șase răspunsuri la o întrebare au fost notate împreună, amestecate și marcate cu litere: 17 întrebări aveau o cheie.
- **$44.88 pentru sesiuni și cam $2.67 pentru notare, cam $47.60 în total,** sub un plafon ferm de $80.

| Variantă | Cost | Pe sesiune | Față de linia de bază | Sarcini mai ieftine | Scor | Subagenți | Contextul principal la vârf |
|---|---|---|---|---|---|---|---|
| Fără indiciu, fără rutare | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Indiciu la fiecare prompt | $15.14 | $0.76 | cu 4% mai scump | 5 din 10 | 0.97 | 1 | 59k |
| Rutare făcută de mod | $15.20 | $0.76 | cu 5% mai scump | 4 din 10 | 0.97 | 0 | 59k |

Scorul numără laolaltă notele oarbe și verificările automate; 1.00 înseamnă totul corect.

**Ce am găsit.**
- **Modelul a delegat o singură dată în 60 de sesiuni.** Cu indiciul, la al treilea prompt al revizuirii culorilor și mișcării, a pornit un subagent pe modelul mijlociu la effort medium, cum spunea indiciul, pentru $0.18. Fără indiciu nu a delegat niciodată, așa că rutarea nu a avut ce ruta.
- **Nicio variantă nu a fost mai ieftină.** Amândouă au costat cu 4–5% mai mult decât linia de bază și fiecare a fost mai ieftină la doar 4 sau 5 din cele 10 sarcini. Sarcină cu sarcină, diferența a mers de la cu 23% mai ieftin la cu 33% mai scump, în ambele sensuri, în ambele variante. Aceasta este împrăștierea dintre două rulări pe care a văzut-o testul purtătorului (25–40%), nu un efect al variantei.
- **Calitatea s-a menținut.** Fiecare verificare automată a trecut în toate cele 60 de sesiuni. Notele oarbe au diferit între variante cu unul sau două răspunsuri incomplete, ceea ce este în limita inconsecvenței proprii a evaluatorului (vezi Greșeli).
- **Contextul principal a rămas mic,** 58–59k tokeni la vârf în fiecare variantă. Nu s-a putut vedea dacă delegarea ține mai mic contextul unei sesiuni lungi: nu a existat nici un context mare, nici delegare.

**Ce înseamnă.**
- După regula noastră de oprire (cel puțin cu 10% mai ieftin în total și la cel puțin 6 din cele 10 sarcini, scorul cel mult cu 0.05 mai mic, nicio verificare automată picată), nici indiciul, nici rutarea nu câștigă. **Nimic nu se construiește,** iar pasul 5, munca reală cu opțiunea pornită, nu rulează: nu există nicio opțiune de pornit.
- La acest fel de muncă, modelul mare a ales să facă munca în propriul context, iar răspunsurile arată că a avut dreptate. O economie prin delegare are nevoie de delegare, iar un indiciu scurt nu a adus-o.
- Constatarea scării rămâne valabilă pentru oricine deleagă intenționat: subagenții de căutare pe modelul mic la effort medium au răspuns aproape la fel de bine, la o fracțiune din cost.

**Greșeli.**
- **Formatul evaluatorului.** Patru din cele 17 apeluri de notare nu au dat o notă utilizabilă: evaluatorul a răspuns în text simplu în loc de structura cerută și a marcat răspunsurile cu „Answer A” în loc de „A”. Rulatorul nostru nu a citit niciuna dintre forme, deci primul raport s-a sprijinit pe 13 întrebări. Rulatorul le acceptă acum pe amândouă, iar noi le-am renotat pe cele patru; apelurile irosite au costat cam $1.
- **Consecvența evaluatorului.** Două răspunsuri la aceeași întrebare, unul din linia de bază și unul cu indiciul, au făcut aceeași scăpare: au spus că nimic nu scrie în `.gitignore`, când de fapt configurarea inițială îi adaugă o linie. Notarea finală l-a marcat pe unul incomplet și l-a trecut pe celălalt; o încercare anterioară, pe care am aruncat-o, picase unul dintre ele. O diferență de unul sau două răspunsuri între variante este în limita acestui zgomot.
- **Împărțirea dintre conversația principală și subagenți.** O rulare de probă a arătat că un subagent care lucrează în prim-plan nu își scrie întotdeauna propriile mesaje în jurnalul sesiunii, deci jurnalul singur îi poate subestima pe subagenți. Totalul a fost corect. Rulatorul păstrează acum și costul pe model pe care Claude Code îl raportează la final.

**Limite.** Un singur depozit, zece sarcini, câte două rulări, un singur model la un singur effort. Sesiunile de două sau trei prompturi nu sunt lungi; o sesiune lungă sau sarcini mai mari pot delega mai des (în testul purtătorului, sarcinile mari au delegat de 2 ori din 6). Indiciul a mers cu fiecare prompt; un indiciu o dată pe sesiune nu a fost încercat, fiindcă deja acesta nu a adus aproape nicio delegare.
