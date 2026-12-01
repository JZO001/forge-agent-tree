# Baza wiedzy

> **Nowość w 0.2.0.** Cztery skille i strona w panelu zakładają, sprawdzają, rozbudowują i optymalizują instrukcje, które Claude Code wczytuje do każdej sesji projektu. Działają tylko wtedy, gdy je uruchomisz, albo gdy włączysz jedną z dwóch opcji, które są domyślnie wyłączone. Części, których jeszcze nie zbudowano, wymienia rozdział [Czego jeszcze nie ma](#czego-jeszcze-nie-ma).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Film: baza wiedzy, 1 minuta 19 sekund"></a><br>Film trwający 1:19, z angielskim komentarzem.</p>

Claude Code wczytuje plik instrukcji projektu do każdej sesji. To `CLAUDE.md` razem z każdym plikiem, który importuje. Każdy subagent ogólnego przeznaczenia i każdy agent workflow wczytuje go ponownie. Taki plik zwykle rośnie, aż większość dotyczy zadań innych niż to, które jest właśnie na stole.

Baza wiedzy utrzymuje go małym. Ma dwie części:
- **rdzeń**, którego potrzebuje każde zadanie;
- **pliki tematów**, które zadanie czyta tylko wtedy, gdy ich potrzebuje.

Rdzeń zawiera **mapę**, która wymienia zadania, które muszą przeczytać każdy plik tematu.

Metoda, która za tym stoi, pomiary i ich koszty są w [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pl.md#optymalizacja-bazy-wiedzy).

## Spis treści

- [Układ](#układ)
- [Po co mały rdzeń](#po-co-mały-rdzeń)
- [Pierwsze kroki](#pierwsze-kroki)
- [Skille](#skille)
  - [forge-kb-init: założenie bazy](#forge-kb-init-założenie-bazy)
  - [forge-kb-check: czy jest w formie?](#forge-kb-check-czy-jest-w-formie)
  - [forge-kb-learn: niech rośnie](#forge-kb-learn-niech-rośnie)
  - [forge-kb-optimize: podział tam, gdzie się opłaca, i porządki](#forge-kb-optimize-podział-tam-gdzie-się-opłaca-i-porządki)
- [Dowody dla reguł](#dowody-dla-reguł)
- [Dwa ustawienia zasad](#dwa-ustawienia-zasad)
- [Strona w panelu](#strona-w-panelu)
- [Bezpieczeństwo](#bezpieczeństwo)
- [Wymagania](#wymagania)
- [Koszt i dane](#koszt-i-dane)
- [Czego jeszcze nie ma](#czego-jeszcze-nie-ma)

## Układ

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

- **Rdzeniem jest `AGENTS.md`**, a `CLAUDE.md` tylko go importuje, ponieważ inne narzędzia do kodowania czytają także `AGENTS.md`.
- **Mapa sprawia, że to działa.** Każdy wiersz wymienia plik tematu i zadania, które muszą go przeczytać najpierw, na przykład „dotykanie przepływu płatności albo zwrotu”. Nazywaj zadania i temat, nie same pliki: w naszych testach wyzwalacz, który wymieniał tylko pliki, nie zadziałał dla zadania, które dotyczyło jego tematu.
- **„Always”** (zawsze) zawiera kilka jednowierszowych reguł, których musi przestrzegać każde zadanie, każda ze wskazaniem pliku ze szczegółami. Reguła, której złamanie jest kosztowne i która przecina tematy, należy tutaj. Taki wiersz działał, nawet gdy plik tematu nie został otwarty.
- **Dziel się nią.** Zatwierdź w repozytorium `CLAUDE.md`, `AGENTS.md` i `AI/`, żeby każdy, kto pracuje nad projektem, dostawał te same instrukcje. Poza kontrolą wersji zostaje tylko `AI/.kb/`. Tak robi init, chyba że poprosisz inaczej.

## Po co mały rdzeń

- **Za każdy wiersz rdzenia płaci się raz po raz.**
  - Gdy startuje sesja lub agent albo cache promptów wygasł, rdzeń jest zapisywany do cache. Claude Code używa godzinnego czasu życia cache, a zapis do niego kosztuje dwukrotność ceny wejścia.
  - Przy każdym innym zapytaniu rdzeń jest czytany z cache po niewielkim ułamku ceny wejścia.
- **Zysk jest największy tam, gdzie wiele kontekstów startuje na zimno:** subagenci, agenci workflow, uruchomienia headless, wygasły cache. W długiej rozmowie rdzeń jest czytany z cache, co jest tanie, więc oszczędność jest tam mała. Każda sesja zyskuje jednak miejsce w kontekście.
- **Czytanie plików tematów też kosztuje.** Plik tematu, który zadanie przeczyta, zostaje w jego kontekście, a czytanie może wymagać dodatkowych tur. Podział opłaca się tylko wtedy, gdy wyzwalacze są precyzyjne. Jeśli każde zadanie czyta każdy plik tematu, nic się nie oszczędza.
- **Bez obietnic.**
  - Nie obiecujemy lepszych odpowiedzi.
  - Na subskrypcji nie umiemy powiedzieć, o ile wolniej wyczerpują się limity użycia.

## Pierwsze kroki

1. **Zainstaluj moda** (zobacz [README](README.pl.md#instalacja)). Skille przychodzą razem z nim.
2. **Otwórz stronę.** W folderze projektu otwórz panel i naciśnij `t` (strona optymalizacji). Dopóki baza wiedzy nie jest skonfigurowana, jej wiersz mówi `nieskonfigurowana · ← zacznij tutaj ▸`. Naciśnij go.
   - Albo wpisz `/forge-agent-tree:forge-kb-init`: Claude Code wymienia skille pod nazwą pluginu.
3. **Idź za blokiem `Pierwsze kroki`.** Numeruje kroki i zaznacza ten do wykonania: krok pulsuje, a wskazówka obok mówi to słowami (`← zacznij tutaj`). Przegląd, Nauka i Optymalizacja otwierają się, gdy Init zapisze szkielet: rdzeń z zasadami. Rdzeń bez reguły nauki też się liczy; strona mówi wtedy, że Claude uczy się tylko na prośbę.
4. **Naciśnij `► Init`.**
   - Przegląda projekt i zadaje kilka pytań w jednej wiadomości. Na każde można nie odpowiadać, a „wartości domyślne” też są odpowiedzią.
   - Potem proponuje pliki: ich drzewo, cel i wyzwalacz każdego pliku oraz szkic rdzenia. Jeszcze niczego nie zapisuje.
5. **Zatwierdź.** Przeczytaj propozycję, potem naciśnij `► zapisz` (pulsuje, `← gdy Claude zaproponuje`) albo uruchom skill ponownie z `write`.
   - `► zapisz` pojawia się, gdy tylko tura Init się kończy, także po jego pytaniach: strona nie odróżni pytań od propozycji. Naciśnij go, gdy Claude zaproponuje pliki.
   - Jeśli `write` niczego nie zapisał, `► zapisz` wraca raz, na wypadek gdyby Claude zamiast tego zaproponował. Drugi `write`, który niczego nie zapisuje, znaczy, że nie było nic do zapisania, i wtedy przycisk już nie wraca.
   - Dlaczego drugie naciśnięcie: pozwolenia skilla trwają tylko przez turę, w której go uruchomiono.
   - Zwykłe „tak” też działa, ale wtedy Claude Code pyta o pozwolenie przed każdym zapisem.
6. **Od tego momentu** strona pokazuje się w całości:
   - `► szybki` pulsuje, z `← dalej: pierwsza ocena`, aż do pierwszego przeglądu. Sprawdza bazę wiedzy i wystawia ocenę;
   - nauka utrzymuje ją na bieżąco (zobacz [niżej](#forge-kb-learn-niech-rośnie)).

## Skille

Każdy skill działa jako zwykła tura twojej sesji, na jej modelu, jakbyś go wpisał. Przyciski panelu wpisują go za ciebie. Gdy Claude jest zajęty, Claude Code kolejkuje uruchomienie do końca tury.

### forge-kb-init: założenie bazy

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

To, co baza wiedzy dodaje, nie jest streszczeniem kodu: kod opisuje się sam, a kopia się od niego rozjeżdża. Init zapisuje trzy rzeczy:
1. **Szkielet:**
   - rdzeń z jego mapą, reguły jego utrzymania i regułę nauki;
   - `CLAUDE.md`, który tylko importuje rdzeń;
   - zasady;
   - pliki tematów dla obszarów projektu.
2. **To, co wiedzą tylko ludzie:** do czego służy projekt, decyzje i dlaczego, oraz czego nie robić. Pochodzi to z twoich odpowiedzi, nigdy z zgadywania.
3. **Minimalną mapę projektu:** tylko to, czego odkrycie jest powolne. Czyli jak zbudować, przetestować i uruchomić projekt, jego punkty wejścia i krótką tabelę folderów najwyższego poziomu.

**Kroki:**
1. **Przegląd.** Czyta to, co wczytuje Claude Code, pliki tematów, zasady, pliki instrukcji innych narzędzi, manifesty, CI, dokumenty i foldery oraz rozmiar i wiek historii.
2. **Wywiad**, każde pytanie można pominąć:
   - do czego służy projekt i dla kogo;
   - język rozmowy z tobą (domyślnie ten, w którym piszesz) i język bazy wiedzy (domyślnie angielski);
   - dotychczasowe decyzje, czego nie wolno robić i czego nie będzie się budować;
   - sposób pracy;
   - konwencje, których kod nie pokazuje;
   - czy trzymać bazę wiedzy poza kontrolą wersji (domyślnie nie);
   - tryb nauki (domyślnie zapisuje sam).
3. **Propozycja** i postój, aż ją zatwierdzisz.
4. **Zapis**: najpierw kopia zapasowa, potem pliki, potem strażnik (zobacz [Bezpieczeństwo](#bezpieczeństwo)).

**W projekcie, który ma już instrukcje:**
- **Nigdy nie nadpisuje.** To, co dodaje, trafia obok istniejącego tekstu, a strażnik sprawdza, że każdy wiersz, który tam był, wciąż jest. Wiersz mógł też przejść do innego pliku.
- **`CLAUDE.md` z zawartością** ma swój tekst przeniesiony słowo w słowo do `AGENTS.md` i staje się importem.
- **Istniejący `AGENTS.md` lub istniejące zasady zostają.** Proponowane są tylko te części szkieletu, których im brakuje, ich własnym głosem.
- **Pliki instrukcji innych narzędzi** (Copilot, Cursor, Gemini) są czytane: ich reguły projektu są proponowane do rdzenia, z podaniem źródła. Żaden nie jest usuwany.
- **Nie dzieli ani nie porządkuje.** Sugeruje przegląd, który mówi, czy któreś z tych jest potrzebne.

**W innym języku** każdy plik jest pisany w tym języku, z jednym wyjątkiem: wiersz limitów rozmiaru w zasadach zostaje po angielsku, ponieważ czytają go narzędzia.

### forge-kb-check: czy jest w formie?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Sprawdza rdzeń i pliki tematów oraz wystawia ocenę.

**Co sprawdza:**
- **Liczone skryptem,** dokładnie i za darmo:
  - rozmiary, wobec limitów rozmiaru projektu;
  - powtórzenia, słowo w słowo;
  - martwe odwołania do plików i ścieżek, które nie istnieją, oraz do sekcji samym jej tytułem (`see "Sounds"`), gdy ta sekcja stoi w innym pliku, jak zostawia je podział;
  - czy `AI/.kb/` jest ignorowany przez kontrolę wersji;
  - co się zmieniło od zapisania bazy wiedzy, na przykład nowa sekcja dopisana na końcu rdzenia.
- **Oceniane przez model:**
  - powtórzenia innymi słowami;
  - przestarzały tekst;
  - sprzeczności;
  - które części rdzenia należą tylko do jednego tematu: jaki udział rdzenia dałoby się podzielić.
- **Z `thorough`** sprawdza też do 10 twierdzeń wobec kodu.

**Tylko czyta.** Zapisuje swój raport i nic poza tym, w `AI/.kb/`: `check-<time>.md` z `.json` obok oraz `check-latest.json` dla panelu.

**Oceny:**

| Ocena | Kiedy | Co zrobić |
|---|---|---|
| ▲ **Podzielić** | Rdzeń jest ponad swoim limitem rozmiaru, a połowę lub więcej dałoby się podzielić. Ta ocena ma pierwszeństwo przed pozostałymi. | Uruchom [optymalizator](#forge-kb-optimize-podział-tam-gdzie-się-opłaca-i-porządki): najpierw szacuje bilans i przenosi tekst słowo w słowo tylko tam, gdzie się to opłaca. |
| ▲ **Podzielić dalej** | To samo, tam gdzie pliki tematów już istnieją. | To samo. |
| ✓ **Zostawić** | Rdzeń mieści się w limicie rozmiaru, z najwyżej 5 ustaleniami o powtórzeniach lub przestarzałym tekście i bez błędu. | Nic. Raport wymienia ustalenia, jeśli chcesz je poprawić. |
| ✓ **Zostawić, ponad limitem** | To samo, ale rdzeń przekracza swój limit. | Podnieś limit rozmiaru rdzenia do wartości, którą proponuje raport: rozmiar rdzenia plus dziesiąta część, zaokrąglone w górę do 5 KB. Użyj wiersza strony `Limit rozmiaru rdzenia` albo edytuj wiersz zasad. |
| ▲ **Uporządkować ręcznie** | Więcej niż 5 ustaleń albo błąd, ale razem najwyżej 10. | Popraw wymienione ustalenia (każde z `file:line`) albo poproś Claude, by je poprawił. |
| ▲ **Uporządkować** | Razem więcej niż 10. | Uruchom optymalizator z `tidy`: proponuje zmianę dla każdego ustalenia i stosuje te, które zachowasz. |

- **Błąd liczy się bez względu na rozmiar:** martwe odwołanie, sprzeczność albo twierdzenie, któremu przeczy kod.
- **Cztery ostatnie oceny obowiązują,** gdy rdzeń mieści się w limicie rozmiaru albo go przekracza, ale mniej niż połowę dałoby się podzielić.
- **Progi** (5, 10 i połowa) to wartości z osądu. Ustalono je na garstce projektów i są takie same dla każdego projektu.

**Co pomija w ocenie** (nowość w 0.2.1):
- **Nagłówki i wiersz nagłówkowy podzielonego pliku** nie liczą się jako powtórzenia: podział celowo zostawia nagłówek przeniesionej sekcji w jej starym miejscu.
- **Ustalenie zostawione celowo:** ustalenie, które porządki optymalizatora zostawiły bez zmian, z podaniem powodu, jest odnotowywane w `AI/.kb/kept.json`. Raport wypisuje je pod „Kept on purpose”, a ocena je pomija, dopóki jego tekst się nie zmieni. Dzięki temu ocena uspokaja się po jednych porządkach.
- **Odwołanie przez stare miejsce przeniesionej sekcji** nadal tam prowadzi, przez wskaźnik zostawiony na jej miejscu. Raport wypisuje je dla porządków, które mogą skierować je na nowy plik.
- **Pliki tematów ponad ich limitem rozmiaru** są wypisywane z krokiem, który je dzieli (`plan` optymalizatora). Plik, który plan zostawił w całości, jest wypisywany osobno, z powodem.

**Szacowana oszczędność.** Raport szacuje też, ile oszczędziłby podział. Odtwarza zarejestrowaną pracę interaktywną projektu z lokalnych transkryptów Claude Code, tak jakby podzielna część rdzenia już była w plikach tematów.
- To projekcja, nie pomiar, a ocena od niej nie zależy.
- Projekt bez historii dostaje zysk na zdarzenie (zapytanie z cache, zimny start, nowy agent) i przykładowy dzień, opisane jako takie.

**Odczyty plików tematów.** Tam, gdzie pliki tematów istnieją, raport liczy też, z tych samych lokalnych transkryptów, ile z najnowszych sesji interaktywnych (do 30) czytało każdy plik tematu. Plik czytany w co najmniej połowie z nich, gdy sesji jest 10, jest wymieniany: może należeć do rdzenia. To pomiar, jest tylko wypisany, a ocena od niego nie zależy. Liczone są tylko odczyty głównego wątku, nie subagenta.

**Dwa sposoby liczenia:**
- **`script`** (domyślny): liczy Node. Jest dokładny i zużywa mniej tokenów.
- **`model`**: liczy sam model, bez potrzeby Node. Kosztuje więcej tokenów i jest mniej dokładny.
- Tam, gdzie brakuje Node, skill mówi o tym i proponuje tryb modelu. Nigdy sam nie przełącza.

### forge-kb-learn: niech rośnie

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Miara.** Wpis trafia do bazy tylko wtedy, gdy przyszła sesja nie dowiedziałaby się tego z kodu w pięć minut, a oszczędziłby jej godziny. Przykłady to pomiar, ściana, w którą uderzono, odrzucona alternatywa (i dlaczego) albo pułapka. „Nic wartego zachowania” to odpowiedź prawidłowa i częsta.

**Nauka odbywa się na dwa sposoby:**
1. **Na końcu zadania, według reguły nauki rdzenia**, którą zapisuje init. Claude pyta siebie, czy zadanie nauczyło czegoś, co spełnia miarę. Jeśli tak, Claude zapisuje to tam, gdzie należy, z dowodami, odnotowuje w logu i kończy odpowiedź jednym wierszem o tym, co zapisał. W trybie najpierw-proponuje wypisuje zamiast tego kandydatów. Jeśli nic nie spełnia miary, nic nie mówi. Nie potrzeba do tego osobnego uruchomienia.
2. **Skill, do celowych zbiorów:**
   - z tej sesji od ostatniego zbioru, do ostatniego kompaktowania (to, co po nim, wciąż jest w kontekście Claude);
   - albo z minionej sesji projektu (`session <id>`).

**Jak działa skill:**
- **Czyta skrót transkryptu sesji:** słowa obu stron, jeden wiersz na każde wywołanie narzędzia, pierwsze wiersze błędu i odpowiedzi subagentów. Pomija rozumowanie i wyniki narzędzi. Długa sesja jest czytana w częściach.
- **Poprawia, zanim doda.** To, co praca dowiodła jako błędne lub przestarzałe, idzie pierwsze, każda poprawka jako osobny wpis.
- **Kieruje każdego kandydata:**
  - do rdzenia, tylko to, co kształtuje każde zadanie;
  - do pliku tematu, tam gdzie czytelnik będzie, gdy tego potrzebuje;
  - do komentarza w kodzie;
  - do osobistej pamięci asystenta, jeśli chodzi o to, jak ktoś lubi pracować. Takie tylko wymienia, nie zapisuje;
  - albo donikąd.

**Dwa tryby,** ustawiane w zasadach:
- **Zapisuje sam** (domyślny): zapisuje wpisy i odnotowuje każdy w `AI/.kb/learn-log.md`, najnowsze pierwsze. Poprawka zachowuje stary tekst w logu.
- **Najpierw proponuje:** wypisuje kandydatów, ponumerowanych, z dowodami, i zatrzymuje się. `► zapisz` albo skill z `write 1 3` zapisuje te, które zachowasz.
- **`propose`** zawsze najpierw wypisuje, bez względu na tryb.

**Pilnuje tego, co zapisał** (nowość w 0.2.0):
- **Detektor dla reguły o poleceniu lub środowisku** (brakujący program, forma lub flaga, której polecenie wymaga, ścieżka, wersja), nigdy dla decyzji projektowej. Zobacz [Dowody dla reguł](#dowody-dla-reguł).
- **Nigdy nie dodaje z powrotem tego, co usunąłeś.** Gdy wpis, o którym log mówi, że go dodano, zniknął z bazy wiedzy, a optymalizator go nie przeniósł ani nie przepisał, nauka bierze go za usunięty przez ciebie i nie dodaje go ponownie.

**Czego nigdy nie robi:**
- **Nigdy nie usuwa ani nie odwraca decyzji człowieka**, takiej jak reguła, którą ustaliłeś, albo „nie będziemy robić”. Zamiast tego wypisuje decyzję dla ciebie.
- **Nigdy nie robi commita.**

### forge-kb-optimize: podział tam, gdzie się opłaca, i porządki

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Robi dwie rzeczy i zapisuje dopiero po twoim zatwierdzeniu:
1. **Podział:** przenosi z rdzenia do plików tematów, słowo w słowo, to, czego potrzebują tylko niektóre zadania, tam gdzie bilans się opłaca. Dzieli też pliki tematów, które przekraczają swój limit rozmiaru.
2. **Porządki:** poprawia to, co znalazł przegląd (powtórzenia, przestarzały tekst, martwe odwołania) albo, na żądanie, przechodzi przez każdy wiersz.

**Dlaczego najpierw szacuje.** Przeniesienie tekstu z rdzenia oszczędza jego tokeny w każdym zapytaniu sesji, która go nie czyta. Sesja, która go czyta, zwraca tokeny pliku, a każdy odczyt zabiera dodatkowe tury, z których każda czyta ponownie cały kontekst. W naszych testach podział zaoszczędził 20% w jednym projekcie, a w innym kosztował o 15% więcej: tam z rdzenia odeszło niewiele, a większość zadań czytała nowe pliki z powrotem jeden po drugim. Dlatego optymalizator szacuje bilans, zanim cokolwiek zaproponuje, i nie proponuje niczego, gdy się nie opłaca.

**`plan`** (domyślny) tylko czyta:
1. **Próbka własnych zadań projektu:** najnowsze 30 próśb z lokalnych transkryptów Claude Code dla projektu (pierwsza prawdziwa prośba sesji i każda po `/clear` lub długiej przerwie). Gdy jest ich mniej niż 10, model sam pisze 15 typowych zadań, a raport to mówi.
2. **Przebieg modelu:** cel dla każdego bloku rdzenia (zostaje, nowy plik tematu, istniejący), nazwa i wyzwalacz każdego nowego pliku oraz dla każdego zadania próbki pliki, które by przeczytało. Zadanie, którego tekst nie mówi, o czym jest (zgoda, „dalej”), jest oznaczone jako niejasne i pomijane.
3. **Reguły, skryptem:**
   - plik, który przeczytałaby połowa zadań lub więcej, zostaje w rdzeniu;
   - dwa pliki czytane razem przez co najmniej 70% zadań, które czytają któryś z nich, z których jeden ma poniżej 3 KB, stają się jednym;
   - plik poniżej 2 KB dołącza do pliku, z którym jest czytany najczęściej, albo zostaje w rdzeniu;
   - wiersz mapy każdego nowego pliku też jest liczony: jest wczytywany do każdej sesji.
4. **Bilans:** dla każdego nowego pliku jego tokeny w każdym zapytaniu sesji, która go nie czyta, wobec 4 dodatkowych tur kontekstu sesji, tam gdzie jest czytany. Długość i kontekst sesji to mediany samego projektu, z jego transkryptów; przy mniej niż 3 zarejestrowanych sesjach wartości domyślne (40 zapytań, kontekst 80k tokenów), a raport to mówi. 4 tury na odczyt skalibrowano na zmierzonych przebiegach dwóch projektów. Tam gdzie pliki tematów już istnieją i zarejestrowano dość sesji, używane są ich zmierzone udziały odczytów.
5. **Ocena:** „podzielić”, gdy oszczędność netto sięga 10% tego, ile rdzeń kosztuje sesję; w przeciwnym razie „zostawić jak jest” i, gdzie rdzeń przekracza limit rozmiaru, rada podniesienia limitu.

Raport (`AI/.kb/optimize-<time>.md`) podaje rdzeń przed i po, nowe pliki z ich wyzwalaczami i udziałami, co zostaje w rdzeniu i dlaczego oraz bilans. Nie pokazuje tekstu żadnego zadania, tylko liczby i udziały.

**Pliki tematów ponad ich limitem rozmiaru** (nowość w 0.2.1). `plan` bierze też każdy plik tematu, który przekracza swój limit rozmiaru, chyba że plan zostawił go w całości:
- **Model pracuje na konspekcie pliku:** jego sekcjach, a sekcję ponad limitem widzi jako jej część otwierającą i jej podsekcje. Czyta fragment tylko tam, gdzie nagłówek nie mówi dość, nigdy cały plik.
- **Jeden poziom, bez drzewa.** Nowy plik stoi obok swojego rodzica, a mapa rdzenia wymienia go w wierszu rodzica, z tym, kiedy go czytać: „Before a dialog read `AI/FRONTEND_DIALOGS.md` as well.” Nagłówek przeniesionej sekcji zostaje w starym miejscu, z „Moved word for word to `FRONTEND_DIALOGS.md` on …” pod nim, więc stare odwołania nadal tam prowadzą.
- **O tym, co jest proponowane, decyduje limit rozmiaru; szacunek tylko informuje.** Każda pozycja mówi, ile podział oszczędziłby lub kosztowałby w tokenach na sesję, po cenie odczytu z cache. Za plik tematu płaci się tylko wtedy, gdy zadanie go czyta, więc przy dużej bazie wiedzy podział często oszczędza niewiele, a raport to mówi: „proposed for the size limit”.
- **Miejsce w rdzeniu.** Każdy nowy plik dodaje zdanie do mapy rdzenia, przy każdym zapytaniu. Model dostaje informację, ile miejsca zostało w rdzeniu, i woli kilka szerokich plików niż wiele wąskich. Raport podaje rozmiar rdzenia ze wszystkimi pozycjami: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB”.
- **Zostawione w całości:** plik, którego nie da się podzielić (jedna sekcja bez podsekcji albo archiwum, którego żadne zadanie nie czyta), zostaje w całości, z powodem. Podział, który zostawiłby plik ponad limitem, albo dzieli dalej, albo mówi, dlaczego ten plik zostaje w całości. Podział, który pominiesz w numerach, też zostaje w całości, zgodnie z twoją decyzją. Każdy z nich jest odnotowywany w `AI/.kb/kept.json` i nie jest proponowany ponownie, dopóki nie urośnie o jedną dziesiątą. Aby zaplanować go od nowa, wskaż go: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Raporty wypisują to polecenie obok każdego pliku zostawionego w całości.

**`write`** to zatwierdzenie: uruchom skill ponownie z `write` albo naciśnij `► zapisz`. Aby zachować tylko niektóre pozycje, podaj ich numery: `write 2,4` albo `write 1-5`. Wszystko, co nie jest numerem ani zakresem, jest odrzucane i nic nie zostaje zapisane. Pracę wykonuje skrypt, bez modelu:
- najpierw kopia zapasowa;
- bloki przenoszą się słowo w słowo, pod nagłówkami, pod którymi stały; każdy nowy plik zaczyna się od tytułu i wiersza mówiącego, kiedy go czytać; mapa dostaje jeden wiersz na plik, tylko z plikiem i jego wyzwalaczem;
- każdy plik zachowuje swoje końce wierszy;
- **kontrola wierszy:** każdy wiersz starego rdzenia musi być w nowych plikach słowo w słowo. Przy braku albo błędzie strażnika zapis jest cofany, a kopia zapasowa przywracana;
- niczego nie zapisuje, jeśli baza wiedzy zmieniła się od planu;
- po podziale pliku tematu wypisuje odwołania, które docierają do przeniesionej sekcji przez jej stare miejsce (następne porządki proponują skierować je na nowy plik), oraz pliki spoza bazy wiedzy, które wymieniają podzielony plik, takie jak polecenie albo agent, do ręcznego sprawdzenia.

**`tidy`** pracuje na ustaleniach ostatniego przeglądu. Jeśli przegląd jest starszy niż ostatnia zmiana bazy wiedzy, najpierw prosi o przegląd.
- Model proponuje zmianę dla każdego ustalenia: dokładny stary tekst, nowy tekst, rodzaj i dlaczego.
- **Nigdy** nie wymyśla reguły, nie osłabia „musi” ani nie usuwa decyzji człowieka lub wiersza „nie będziemy robić”. Decyzja projektowa zostaje, nawet gdy kod ją realizuje. Sprzeczność jest wypisywana dla ciebie, nigdy rozstrzygana. Tam, gdzie jedną z jej stron jest wiersz nauki w zasadach, wiersz `Nauka` na stronie rozstrzyga ją jednym naciśnięciem.
- **Może zostawić ustalenie bez zmian,** z podaniem powodu: na przykład dwa wpisy o tej samej formie, które odnotowują różne rzeczy. `tidy write` je odnotowuje, a przegląd je pomija, dopóki jego tekst się nie zmieni.
- Dostajesz ponumerowaną listę. `tidy write`, z numerami do zachowania (żadnych: wszystkie), albo `► zapisz` je stosuje: kopia zapasowa, każda zmiana tylko tam, gdzie jej stary tekst stoi dokładnie raz, odtworzenie logu (zmiany zastosowane do starego tekstu muszą dać dokładnie nowy tekst), strażnik i dziennik zmian (`AI/.kb/changes-<time>.md`).

**`tidy full`** to staranny przebieg przez każdy wiersz każdego pliku, tylko na żądanie: subagent na plik, z tymi samymi regułami i jeszcze jedną kontrolą, że każdy stary wiersz jest albo zachowany, albo wyjaśniony zmianą.
- **Kiedy warto:** tylko po dużej przebudowie, takiej jak scalenie wielu dokumentów, pierwsze porządki starego projektu albo duży podział. Przy bazie wiedzy utrzymywanej ręcznie zyskuje niewiele: w naszym pomiarze zmniejszył jedną o 0.6%, a jego wartością było kilka poprawek, jedna z nich to prawdziwy błąd, którego przegląd nie zobaczył.
- **Ile kosztuje:** około $3–6 za bazę wiedzy 115 KB, więcej za większą. Powyżej 200 KB najpierw zatrzymuje się z oszacowaniem, a `tidy full go` (albo `► start` na stronie) go uruchamia.
- **Na co uważać:** przeczytaj ponumerowaną listę przed zatwierdzeniem. Przepisuje tekst, a o sprzecznościach decydujesz ty.

**Czego nie robi:** nie buduje drzewa (każdy plik tematu zostaje jeden poziom pod mapą rdzenia), nie robi commita i nie uruchamia się sam: żadna opcja go nie startuje. Pełny przebieg tylko redaguje tekst: niczego nie dzieli.

## Dowody dla reguł

Regułę o poleceniu lub środowisku można sprawdzić wobec tego, co robią twoje sesje. Nauka nadaje takiej regule **detektor**, a przegląd liczy w twoich sesjach, jak często reguła się pojawiła, sprawdziła albo została podważona.

- **Detektor** nazywa swoją regułę (plik i pierwsze słowa reguły tak, jak tam stoją) i ma trzy wzorce:
  - `scope`, na poleceniach: kiedy reguła ma znaczenie (`pytest`);
  - `confirm`, na takim poleceniu i jego wyniku: reguła się sprawdziła (`python -m pytest` i jego testy przeszły);
  - `contradict`, opcjonalny: reguła się nie sprawdziła, na przykład sposób, przed którym ostrzega, zadziałał. Błąd, który nauczył reguły, ją potwierdza, więc nigdy nie jest tym, co przeczy.
- **Jest przyjmowany tylko na dowodach.** Skrypt nauki zachowuje detektor tylko tam, gdzie jego `confirm` sprawdził się w co najmniej dwóch z najnowszych sesji projektu, i sam nazywa te sesje. Wzorzec musi się kompilować, mieć poniżej 200 znaków i nie zawierać powtarzanej grupy z powtórzeniem w środku (która mogłaby działać w nieskończoność). Detektor, który tego nie spełnia, jest pomijany, a reguła zostaje, jak napisana.
- **Raz przyjęty, jest ustalony.** Później może się zmienić tylko jego `contradict`: poprawka może jedynie wyjąć regułę z dowodów, nigdy ich zmyślić. Nowy detektor potrzebuje nowego identyfikatora.
- **Przegląd go liczy**, skryptem, w najnowszych 30 sesjach interaktywnych: sekcja **Rule evidence** w jego raporcie, tabela reguł z liczbą sesji, w których każda się pojawiła, sprawdziła i została podważona, oraz reguły, które nigdy się nie pojawiły. Reguła podważona później, niż ostatnio się sprawdziła, jest ustaleniem, od 10 sesji: może być nieaktualna. Ocena od tego nie zależy.
- **Panel** pokazuje to pod `Ostatni przegląd`: `reguły  12 śledzonych · ▲ 1 podważona`.
- **Detektory są lokalne,** w `AI/.kb/detectors.json`, obok stanu innych narzędzi. Tryb modelu przeglądu (bez Node) żadnych nie liczy.

## Dwa ustawienia zasad

Zasady (`AI/README.md`) należą do projektu. Mówią:
- co warto zapisać i dokąd to trafia;
- jaką formę ma wpis: reguła lub fakt, dlaczego i skąd wiemy (zmierzone, przeczytane albo wywnioskowane);
- poprawiaj, zanim dodasz;
- jak pisać.

Dwa z ich wierszy to ustawienia, które czytają narzędzia:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Tryb nauki** to `zapisuje sam` albo `najpierw proponuje`.
- **Limity rozmiaru:**
  - **Domyślnie 15 KB dla rdzenia i 25 KB dla pliku tematu.** To wartości z osądu, nie pomiary.
  - **Dobrze zorganizowany duży projekt może potrzebować większego rdzenia na stałe.** Przegląd mówi wtedy „zostawić, ponad limitem” i proponuje nową wartość.
  - **Bez tego wiersza obowiązują wartości domyślne.** `► Init` dopisuje wiersz obok istniejącego tekstu.
- **Zmiana:**
  - Strona zmienia każde z ustawień naciśnięciem i najpierw robi kopię zasad.
  - Limity rozmiaru zmieniają się krokami po 5 KB, w granicach 5–100 KB dla rdzenia i 10–100 KB dla pliku tematu.
  - Albo edytuj wiersz ręcznie.
- **Oba wiersze są rozpoznawane tylko po angielsku, tak jak wyżej.** W bazie wiedzy pisanej w innym języku te dwa wiersze zostają po angielsku.

## Strona w panelu

`t` otwiera stronę optymalizacji, wiersz na każdy sposób, by zużyć mniej tokenów. Jej wiersz `Baza wiedzy` otwiera tę stronę. `h` pokazuje pomoc strony.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Strona bazy wiedzy w Forge HUD: szybki przegląd czeka na turę, działa i zmienia ocenę z uporządkować ręcznie na zostawić"></p>

| Wiersz | Co pokazuje |
|---|---|
| `Zawsze wczytane` | Pliki rdzenia, ich rozmiar i szacunek tokenów. Pod nim `▲ ponad limit rozmiaru 15 KB`, gdy rdzeń przekracza limit. |
| `Pliki tematów` | Ile ich jest, gdzie i jaki mają rozmiar. `▲ 1 ponad 25 KB`, gdy plik przekracza limit; plik, który plan zostawił w całości, nie liczy się, dopóki nie urośnie o jedną dziesiątą. |
| `Ostatni przegląd` | Ocena ze swoim znakiem i kiedy działał. Pod nim szacowana oszczędność, `samoczynnie · ≈$0.31`, gdy mod sam uruchomił przegląd, oraz [dowody dla reguł](#dowody-dla-reguł) (`reguły  12 śledzonych · ▲ 1 podważona`), tam gdzie nauka zapisała detektory. Sprzeczność stoi pod nim jako `▲ 1 sprzeczność · decydujesz ty`; tam, gdzie jedną z jej stron jest wiersz nauki w zasadach, osobny wiersz mówi, że wiersz `Nauka` rozstrzyga ją jednym naciśnięciem. Dopóki stoi sprzeczność, ocena nigdy nie jest oznaczona jako zrobiona. |
| `Zmienione potem` | Pliki edytowane od zapisania bazy wiedzy i nowe (`+AI/x.md`). `▲ nowa sekcja na końcu: …`, gdy rdzeń urósł na końcu, co nie jest miejscem dla nowej wiedzy. |
| `Przegląd  ► szybki  ► dokładny` | Uruchamia przegląd. |
| `Nauka  ► teraz  ► zaproponuj` | Uruchamia naukę. `► teraz` zapisuje albo wypisuje, jak mówi tryb projektu. Pod nim ostatni wpis logu nauki (`ostatnio: ✓ 3 wpisy`, albo `ostatnio: nic nie zachowano`). |
| `► Init` | Uruchamia init. Obok `✓ szkielet jest kompletny` albo to, czego szkieletowi brakuje (`brakuje: zasad, …`). Rdzeń bez reguły nauki mówi to na niebiesko pod nim: Claude uczy się wtedy tylko na prośbę, a `► Init` dodaje regułę. |
| `► zapisz` | Pojawia się, gdy `► Init` lub `► zaproponuj` zakończyły się w tej sesji, i zatwierdza to, co zaproponowały. |
| `Optymalizacja  ► plan  ► porządek  ► całość` | Uruchamia optymalizator: plan, który dzieli rdzeń i pliki tematów ponad ich limitem, porządki z ostatniego przeglądu albo pełny przebieg, który tylko redaguje tekst. Pod nim szacunek pełnego przebiegu z rozmiaru bazy wiedzy i ostatni krok (`ostatnio: ▲ plan: podzielić · 89.5 KB → 10.3 KB · ≈ +50%`, `ostatnio: ▲ plan: podzielić 5 tematów na 7 plików`, `ostatnio: ✓ zapisane zmiany: 2`, `ostatnio: ▲ zostają jak są, do zatwierdzenia: 31`, `ostatnio: nic do poprawy · 1 sprzeczność dla ciebie`). Jego przyciski czekają na pierwszy przegląd. |
| `► zapisz`, `► start` (Optymalizacja) | Zatwierdzenie, na które czeka ostatni krok optymalizatora: `► zapisz` po planie, który mówi podzielić, po liście zmian albo po ustaleniach zostawionych bez zmian; `► start` dla pełnego przebiegu, który zatrzymał się na oszacowaniu. Pulsuje. |
| `Nauka  ● zapisuje sam  ○ najpierw proponuje` | Tryb nauki. Naciśnięcie zmienia wiersz zasad. Pokazywany, gdy projekt ma zasady. |
| `Limit rozmiaru rdzenia  − 15 KB +` | Limit rozmiaru rdzenia. Naciśnięcie zmienia wiersz zasad. Przygaszony i nie jest przyciskiem, dopóki zasady nie mają takiego wiersza. |
| `Limit pliku tematycznego  − 25 KB +` | To samo dla pliku tematu. |

- **Naciśnięcie przycisku skilla:**
  - Gdy Claude pracuje, wiersz pokazuje `‖ w kolejce`.
  - Gdy uruchomienie startuje, wiersz pokazuje spinner, aż pojawi się jego wynik.
- **Znaki:**
  - to, co można nacisnąć, jest cyjanowe;
  - `●` oznacza używaną wartość, a `○` inną;
  - `▲` znaczy, że coś wymaga uwagi.
- **Pod każdym skillem** wiersz mówi, co robi z plikami: `tylko czyta: …` (Przegląd), `zapisuje w AGENTS.md/AI/; ► zaproponuj najpierw pyta` (Nauka), `dzieli pliki ponad limit lub porządkuje; ► zapisz` i `► całość: redaguje · ≈ $… · rzadko się opłaca` (Optymalizacja), `proponuje, zapisuje po ► zapisz; nie nadpisuje` (Init).
- **Co pulsuje**, jedno naraz: `► zapisz` lub `► start` optymalizatora, gdy jego ostatni krok czeka na ciebie; w przeciwnym razie `► plan` przy ocenie „podzielić”, `► porządek` przy „uporządkować” (chyba że zostały tylko sprzeczności, które możesz rozstrzygnąć tylko ty), potem `► plan`, gdy plik tematu przekracza swój limit rozmiaru. Gdy optymalizator odpowiedział na przegląd, odpoczywa do następnego przeglądu. Gdy trwa tura Claude, nic nie pulsuje: naciśnięcie tylko czekałoby w kolejce. `► całość` nigdy nie pulsuje: rzadko się opłaca.
- **Dopóki baza wiedzy nie jest skonfigurowana** (rdzeń z zasadami), blok `Pierwsze kroki` stoi w miejscu skilli:
  - ponumerowane kroki: `► Init`, potem Przegląd, Nauka i Optymalizacja, przygaszone i oznaczone `po Init`, bez przycisku, dopóki init nie zapisze szkieletu;
  - krok do wykonania pulsuje, a wskazówka słowami obok mówi to: `← zacznij tutaj` obok `► Init`, potem `← gdy Claude zaproponuje` obok `► zapisz`;
  - pod `► Init` to, czego szkieletowi brakuje (`brakuje: …`); projekt bez żadnej bazy wiedzy mówi „Nic jeszcze nie trafia do każdej sesji.” nad blokiem;
  - tryb nauki i limity rozmiaru pojawiają się, gdy init zapisze zasady.
  - Po wpisaniu każdy skill nadal działa: blok tylko prowadzi.
  - Gdy szkielet jest założony, strona pokazuje się w całości, a `► szybki` pulsuje z `← dalej: pierwsza ocena` do pierwszego przeglądu.
  - Przy wyłączonej opcji Ruch nic nie pulsuje; wskazówki zostają.

**Jej opcje** stoją na dole strony. Są też w `/config`, jako „Baza wiedzy: …”.

| Opcja | Domyślnie | |
|---|---|---|
| Przegląd przez | `script` | Jak przegląd liczy, gdy przycisk go uruchamia: `script` (Node; dokładnie, mniej tokenów) albo `model` (bez Node; więcej tokenów, mniej dokładnie). `off` nie pokazuje na stronie liczb na żywo, tylko te z ostatniego raportu, i nie uruchamia automatyki. |
| Automatyka | wł. | Przelicza liczby strony jeszcze raz przy starcie sesji, po turze, która edytowała plik bazy wiedzy, i według jej minutnika. Kłopot stawia żółte `▲` obok `t`. Tylko czyta pliki i nie kosztuje tokenów. |
| Minutnik | 10 minut | Przy włączonej automatyce przelicza też co tyle minut (0, 5, 10 lub 30), żeby pokazała się też zmiana zrobiona w innym edytorze. |
| Autoprzegląd | wył. | Przy włączonej automatyce, gdy znajdzie nowy kłopot, mod sam uruchamia `► szybki`. Robi to raz dla każdego stanu bazy wiedzy, gdy Claude jest bezczynny. **Kosztuje tokeny**: około $0.2–0.6 na Claude Opus 5.5 po cenach API. |
| Autonauka | wył. | Po skompaktowaniu rozmowy mod uruchamia naukę na końcu tury, raz na kompaktowanie. **Kosztuje tokeny.** Dopóki jest wyłączona, `▲` po kompaktowaniu mówi, że naukę może warto uruchomić. |

## Bezpieczeństwo

- **Kopia zapasowa przed każdym zapisem.** Init, nauka, optymalizator i dwa ustawienia strony najpierw robią kopię plików, które zmienią, do `AI/.kb/backup-<time>/`. Pliki instrukcji często nie są zatwierdzone lub są ignorowane, więc na git nie można liczyć w ich przywracaniu. Uruchomienie, które niczego nie zmieniło, usuwa swoją kopię.
- **Strażnik po każdym zapisie.** Init i nauka porównują wiersze plików przed i po.
  - **Dla init błędami są:**
    - usunięty lub zastąpiony wiersz (wiersz przeniesiony do innego pliku jest w porządku);
    - zostawiony w tekście symbol zastępczy;
    - plik tematu brakujący w mapie;
    - szkielet z brakującą częścią.
  - **Dla nauki błędami są:**
    - usunięta decyzja człowieka;
    - plik tematu bez wiersza w mapie.
  - **Poprawka jest dozwolona** i wypisywana do logu.
  - **Podział optymalizatora** jest trzymany tak jak init (wiersz może się przenieść, nigdy zniknąć), a jego porządki tak jak nauka. Przy błędzie sam cofa zapis.
  - **Co się dzieje z błędem:** skill naprawia go z kopii zapasowej i uruchamia strażnika ponownie.
- **Wąskie pozwolenia.** Każdy skill może zapisywać tylko te pliki:
  - przegląd: `AI/.kb/`;
  - init i nauka: `CLAUDE.md`, `AGENTS.md` i `AI/`;
  - a init także `.gitignore`;
  - optymalizator: `AI/.kb/` (jego odpowiedzi); jego skrypt zmienia bazę wiedzy tylko w kroku `write`, o który poprosiłeś.
  - Cała reszta nie jest z góry zatwierdzona: obowiązują ją zwykłe reguły pozwoleń Claude Code.
- **Strona zapisuje jeden plik:** dwa wiersze zasad, po naciśnięciu, po kopii zapasowej.
- **Nigdy:** commit, push, zmiana w kodzie ani uruchomienie buildu lub testu.

## Wymagania

- **Claude Code 2.1.328 lub nowszy**, z zainstalowanym modem.
- **Node.js 22.18 lub nowszy** dla skryptów skilli, które uruchamiają TypeScript bezpośrednio. Bez niego:
  - przegląd proponuje swój tryb modelu;
  - init i nauka działają dalej bez skryptu. Wciąż najpierw robią kopię każdego pliku, ale nie ma strażnika ani zapisanego stanu, i mówią o tym.
- Skille to zwykłe skille agentów. GitHub Copilot CLI wczytał je w jednym teście, ale wspierany jest tylko Claude Code.

## Koszt i dane

- **Uruchomienie to zwykła tura twojej sesji, na jej modelu.** Kosztuje tokeny po cenach API albo liczy się do limitów użycia twojego planu na subskrypcji.
- **Ile kosztowały uruchomienia w naszych testach.** To zmierzone przykłady, nie obietnice: listopad 2026, Claude Opus 5.5, ceny API, garstka projektów.
  - init: $0.6–1.0;
  - nauka: $0.25–0.8;
  - szybki przegląd: $0.2–0.6;
  - plan optymalizatora: $0.6–0.75; porządki: około $0.25; krok `write`: $0.15–0.45 (tura; samo przeniesienie to skrypt);
  - pełny przebieg: około $3–6 za 115 KB.
- **Automatyka i jej minutnik tylko czytają pliki i nie kosztują tokenów.** Tylko Autoprzegląd i Autonauka same uruchamiają przebiegi, a obie są domyślnie wyłączone.
- **Co jest czytane:**
  - pliki projektu;
  - dla nauki i szacowanej oszczędności lokalne transkrypty Claude Code tego projektu (`~/.claude/projects/<project>/`);
  - dla planu optymalizatora tekst najnowszych próśb z tych transkryptów (najwyżej 30, każda przycięta do 400 znaków), jako jego próbka. Trafia do modelu twojej sesji jak każdy plik, który Claude czyta; jego raport zawiera tylko liczby.
- **Co opuszcza twój komputer:** nic poza własnymi wywołaniami modelu twojej sesji Claude Code. Zobacz [PRIVACY.md](../PRIVACY.md).

## Czego jeszcze nie ma

- **Bilans optymalizatora to szacunek.** Jego 4 tury na odczyt skalibrowano na dwóch projektach, a jego próbka to osąd modelu, które pliki przeczytałoby każde zadanie. Po podziale sekcja „Topic file reads” przeglądu pokazuje prawdziwe odczyty.
- **Plik tematu dzieli się tylko w miejscach jego nagłówków.** Sekcji ponad limitem rozmiaru bez podsekcji nie da się podzielić i zostaje w całości; ręczne zgrupowanie jej pod podsekcjami pozwala późniejszemu planowi ją podzielić.
- **Podział pliku tematu służy bardziej jego limitowi rozmiaru niż tokenom.** Za plik tematu płaci się tylko wtedy, gdy zadanie go czyta, więc jego szacunek jest tylko wskazówką: w naszym drugim projekcie szacunek dla każdego proponowanego podziału był niewielką stratą.
- **Progi i domyślne limity rozmiaru to wartości z osądu.** Pochodzą z garstki projektów, od pustego do takiego, którego rdzeń urósł ponad 50 KB.
- **Część przeglądu wykonywana przez model może różnić się między uruchomieniami.** Część wykonywana przez skrypt jest dokładna.
