# Context

> **Nou în 0.2.0.** Pagina contextului din panou: contextul conversației dintr-o privire, o compactare la o apăsare și, odată ce contextul a crescut până unde compactarea merită, compactarea însăși sau, cu un comutator, doar o sugestie. Citește ce raportează Claude Code despre sesiune. Din 0.2.1 modul ei automat e pornit implicit: rulează `/compact`, un apel de rezumat care costă tokeni. Oprit, pagina nu rulează nimic care costă tokeni decât dacă confirmi o compactare.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Videoclip: pagina contextului, 1 minut și 4 secunde"></a><br>Un videoclip de 1:04, narat în engleză.</p>

Fiecare cerere trimisă de Claude Code poartă întreaga conversație. Cache-ul promptului face fiecare token ieftin, dar conversația este citită din nou la fiecare cerere, așa că una lungă costă mai mult cu fiecare tură. O compactare înlocuiește conversația cu un rezumat, iar fiecare cerere de după ea poartă mai puțin. Claude Code compactează singur doar aproape de limita ferestrei de context sau după aproximativ o oră de inactivitate. Pe o fereastră de 1M, asta lasă o porțiune lungă în care fiecare cerere plătește câteva sute de mii de tokeni.

Pagina contextului arată unde se află conversația și spune când o compactare ar economisi mai mult decât costă. Cum am făcut calculul pe transcrieri reale se găsește în [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ro.md#compactare-la-un-prag).

## Cuprins

- [Ce face o compactare](#ce-face-o-compactare)
- [Primii pași](#primii-pași)
- [Cum funcționează](#cum-funcționează)
  - [Pragul și baza](#pragul-și-baza)
  - [Când așteaptă](#când-așteaptă)
  - [Sugestia](#sugestia)
  - [Singur](#singur)
- [Setările](#setările)
  - [Global sau această sesiune](#global-sau-această-sesiune)
- [Ce câștigi și când](#ce-câștigi-și-când)
- [Pagina din panou](#pagina-din-panou)
- [Riscuri](#riscuri)
- [Ce nu face](#ce-nu-face)
- [Cost și date](#cost-și-date)

## Ce face o compactare

- **Fiecare cerere citește întreaga conversație** din cache-ul promptului. La Claude Opus 5.5, o citire din cache costă $0.20 pe milion de tokeni, așa că o conversație de 450k de tokeni costă cam $0.09 pe cerere doar ca să fie citită, înainte de orice lucru.
- **`/compact` trimite conversația modelului o dată și cere un rezumat.** Conversația continuă de la rezumat. În verificarea noastră live, 452 567 de tokeni au devenit 17 005 în 48 de secunde, pentru cam $0.41.
- **Ce poartă o cerere imediat după ea este baza:** instrumentele, instrucțiunile și rezumatul. În transcrierile noastre a fost de 67–139k de tokeni.
- **O compactare are prețul ei:** apelul de rezumat, noua bază scrisă în cache, o așteptare (83 de secunde la mediana transcrierilor noastre) și detalii care se pierd, așa că Claude poate citi din nou fișiere.
- **Claude Code compactează singur** aproape de limita ferestrei (la 93–97% în transcrierile noastre) și după aproximativ o oră de inactivitate, chiar înainte să expire cache-ul.

## Primii pași

Apasă `t` în panou, apoi `Context`. Nu e nimic de configurat: implicit panoul compactează singur la 50%, cu setările proprii acestei sesiuni.

1. Primul rând al paginii, `Context`, arată cota și tokenii. Apasă-l ca să compactezi acum: un panou îți cere să confirmi (`► compactează acum`).
2. La prag panoul rulează `/compact` la sfârșitul turei; jurnalul o notează.
3. Ca să decizi tu, oprește `Singur`: vine în schimb o sugestie (un aviz, un clopot descendent, `▾` din antet care pulsează), iar tu deschizi pagina și decizi.

`▾` dinaintea cotei contextului din antet deschide aceeași confirmare din arbore.

## Cum funcționează

### Pragul și baza

La sfârșitul fiecărei ture principale, panoul citește contextul pe care Claude Code l-a măsurat pentru acea tură și îl compară cu un punct:

- **Punctul** este cea mai mare dintre două valori: cota din fereastră dată de prag (implicit 50%) și ultima bază plus 200k de tokeni.
- **Niciodată peste 90%:** acolo compactarea proprie a Claude Code vine întâi, așa că panoul o lasă pe ea.

Trei exemple, cu o bază de 78k de tokeni:

| Fereastră | Prag | Punctul |
|---|---|---|
| 1M | 50% | 500k de tokeni (pragul) |
| 1M | 20% | 278k de tokeni (baza + 200k) |
| 200k | oricare | niciunul: baza + 200k se află peste 90%, așa că ajunge compactarea proprie a Claude Code |

**Baza** este prima cerere măsurată după o compactare. Până când se vede o compactare, este prima măsurătoare a sesiunii, cel mult 100k de tokeni (o sesiune reluată sau reîncărcată măsoară întâi întreaga conversație). Între o compactare și următoarea cerere nu există încă una: pagina spune `măsurată la următoarea cerere`.

### Când așteaptă

Panoul decide doar la sfârșitul unei ture și doar când sunt îndeplinite toate acestea:

- contextul este măsurat, nu estimarea `~` pe care Claude Code o dă înaintea unui răspuns;
- niciun subagent și nicio rulare de workflow nu lucrează: rezultatul lor ar ajunge într-o conversație deja rezumată;
- nicio compactare nu așteaptă și nu rulează;
- ultima compactare a fost acum cel puțin 10 minute.

Deci pornirea lui `Singur` nu declanșează nimic de la sine: decide sfârșitul răspunsului următor. Odată ce contextul a trecut de punct, rândul `Următoarea` al paginii spune ce vine: `la finalul turei: compactare`, `la finalul turei: sugestie` sau `atins` când sugestia a venit deja.

### Sugestia

Cu `Singur` oprit, o dată pe ciclu, adică până la următoarea compactare, panoul spune că merită compactat:

- **un aviz:** `Context 52%: compactarea acum economisește ~$0.08 pe cerere · ▾ în antet`;
- **un clopot descendent** (`Compactare` pe pagina sunetelor);
- **`▾` din antet** dinaintea cotei contextului pulsează, până la o compactare;
- **pagina contextului** arată cota rândului `Context` în galben cu `▲`, iar sub el `▲ merită compactat: cu ~$0.08 mai puțin pe cerere`; rândul `Context` al paginii optimizărilor și `t` din rândul tastelor arată și ele un `▲`.

Economia înseamnă tokenii peste bază la prețul de citire din cache al modelului. Este o estimare, înainte de ce pierde compactarea.

### Singur

Cu `Singur` pornit (implicit), la punct panoul rulează singur `/compact` la sfârșitul turei, ca și cum l-ai fi tastat. Nu vine niciun aviz și niciun sunet; jurnalul o notează (`context compactat (auto · 45%)`). Dacă comanda nu rulează, un aviz spune de ce.

## Setările

Pe pagina contextului, sub starea ei:

| Setare | Implicit | |
|---|---|---|
| `Prag` | 50% | Cota din fereastră de la care merită compactat: de la 20% la 90%, cu pasul de 5, sau oprit. |
| `Singur` | on | La punct panoul rulează singur `/compact` la sfârșitul turei, în locul sugestiei. Costă un apel de rezumat. |
| `Sunet` | on | Clopotul sugestiei, o dată pe ciclu. Îl pornește și îl oprește și pagina sunetelor (`Compactare`). |
| `Aviz` | on | Avizul sugestiei, o dată pe ciclu. |

Cu pragul oprit, celelalte trei așteaptă: sunt estompate și își păstrează valorile. Cu `Singur` pornit, sunetul și avizul așteaptă. În `/config`, opțiunile sunt `compactAt`, `compactAuto`, `soundCompact` și `compactToast`.

### Global sau această sesiune

Rândul de deasupra lor, `Setări  ○ Global  ● Această sesiune`, alege ce setări sunt în vigoare în această sesiune:

- **Global:** opțiunile de mai sus, aceleași în fiecare sesiune, așa cum le păstrează `/config`. O schimbare făcută aici ajunge în `/config`.
- **Această sesiune:** cele proprii sesiunii, separat de `/config`. Sunt în vigoare implicit (din 0.2.1), așa că o schimbare făcută aici rămâne în această sesiune.
- **O sesiune pornește cu amândouă la fel**, luate din opțiunile globale așa cum sunt atunci, cu cele proprii în vigoare, și le păstrează în înregistrarea ei: un `/resume` continuă cu ele. O schimbare făcută în altă sesiune ajunge la sesiunile noi doar dacă a intrat în cele globale.

## Ce câștigi și când

O reluare a propriilor noastre transcrieri locale a evaluat regula înainte să fie construită (metoda și tabelele se găsesc în [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.ro.md#compactare-la-un-prag)):

- **La 50%** a economisit 15.2% din costul conversațiilor principale în depozitul pe care l-am măsurat, adăugând 18 compactări și 24 de minute de așteptare în 60 de zile; pe toate proiectele de pe același calculator, 17.5%.
- **La 40%** a economisit cu aproximativ cinci puncte procentuale mai mult, dar cu aproximativ o dată și jumătate mai multe compactări și mai multă așteptare în aceeași măsură (28 de compactări în loc de 18). Sub 40% economia abia mai crește.
- **O compactare se amortizează repede într-o conversație lungă.** În verificarea noastră live, o cerere la 452k de tokeni costa cam $0.09 de citit, iar una la noua bază de 78k cam $0.016. Compactarea, cam $0.41, s-a amortizat după aproximativ șase cereri.

Merită cel mai mult în conversațiile lungi pe o fereastră de 1M care continuă după compactare. Merită puțin sau deloc într-o conversație scurtă, într-o sesiune pe cale să se încheie sau pe o fereastră de 200k, unde garda o ține oprită. Și poate costa mai mult decât economisește acolo unde lucrul are nevoie de detaliile tocmai discutate: un fir lung de depanare, o editare pe jumătate făcută în multe fișiere.

Cifrele reluării sunt o limită superioară pentru bani: ea nu vede fișierele citite din nou după o compactare, detaliile pierdute sau calitatea răspunsurilor. Acolo unde acestea contează mai mult, oprește `Singur`: panoul dă atunci doar o sugestie.

## Pagina din panou

Apasă `t`, apoi `Context`. Pagina, de sus în jos:

| Rând | Ce arată |
|---|---|
| `Context` | Cota și tokenii față de fereastră (`~` cât timp e estimat), `▲` și o cotă galbenă de la 75% sau cu sugestia. Apasă-l ca să compactezi, după o confirmare. Cât o compactare așteaptă sau rulează: `‖ în coadă`, apoi `se compactează`. |
| `▲ merită compactat` | Cu sugestia: cât economisește pe cerere o compactare acum. |
| `Baza` | Ce purta o cerere imediat după ultima compactare, sau `măsurată la următoarea cerere`. |
| `Următoarea` | Unde se află punctul (`de la ~500.0k`); odată ce contextul a trecut de el, ce vine la sfârșitul turei; `cea a lui Claude Code, aproape de limită` acolo unde punctul se află peste 90%. |
| `Ultima compactare` | Acum cât timp, oricine ar fi pornit-o. |
| `Setări` | Ce setări sunt în vigoare: `Global` sau `Această sesiune`. |
| `Prag`, `Singur`, `Sunet`, `Aviz` | Setările în vigoare, fiecare cu un rând despre ea. |

`h` deschide ajutorul paginii, care explică fiecare rând; `t` te duce înapoi la pagina optimizărilor.

## Riscuri

- **O compactare elimină detalii.** Modelul poate citi din nou fișiere, poate întreba din nou și uneori poate greși. Implicit panoul compactează singur, iar ajutorul lui spune cât costă asta; acolo unde lucrul are nevoie de detalii, oprește `Singur` ca să primești în schimb o sugestie.
- **Așteptarea.** O compactare durează aproximativ 80 de secunde. Pornește la sfârșitul unei ture, iar un mesaj pe care îl tastezi între timp așteaptă la rând.
- **Sugestia ar putea deveni insistentă** dacă ar veni des. Garda peste bază și intervalul de 10 minute o răresc, iar ea vine o dată pe ciclu.
- **Claude Code își poate schimba propria compactare.** Plafonul de 90% și măsurarea bazei nu depind de felul în care compactează.

## Ce nu face

- **Mai multe niveluri fixe.** Garda peste ultima bază le înlocuiește, pe orice fereastră.
- **Compactarea subagenților.** Doar conversația principală.
- **Compactarea în timpul unei ture.** Doar la sfârșitul unei ture.
- **Schimbarea setărilor sau a variabilelor de mediu ale Claude Code.** Opțiunile proprii sunt ale modului, în `/config`.
- **Compactarea în inactivitate.** Claude Code face asta singur, după aproximativ o oră.

## Cost și date

- **Pagina nu costă nimic.** Citește consumul pe care Claude Code îl raportează pentru sesiune; niciun apel de model, niciun apel în rețea.
- **O compactare costă un apel de rezumat**, rulat în sesiunea ta ca și cum ar fi tastat: cam $0.41 la 452k de tokeni cu Claude Opus 5.5 în verificarea noastră live (la prețuri API).
- **Ce păstrează:** opțiunile globale în setările de utilizator ale Claude Code (`/config`) și cele două seturi de setări ale acestei sesiuni în înregistrarea sesiunii, în depozitul propriu al modului. Niciun text al conversației.
