# Informacje o wydaniach

## 0.2.1 (2026-11-30)

Domyślne ustawienia strony kontekstu, dwie zmiany w Diecie tokenowej i duże pliki tematów bazy wiedzy.

- **Optymalizator dzieli duże pliki tematów:** `► plan` bierze teraz także każdy plik tematu ponad jego limitem rozmiaru i dzieli go według sekcji, słowo w słowo, na pliki tego samego poziomu; mapa rdzenia wymienia każdy nowy plik w wierszu jego rodzica. Plik, którego nie da się podzielić, plik, który podział zostawiłby ponad limitem, i podział, który pominiesz, zostają w całości i nie są proponowane ponownie, dopóki nie urosną o jedną dziesiątą. `plan` ze ścieżką pliku planuje go od nowa (zob. [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pl.md)).
- **Przegląd uspokaja się po jednych porządkach:** nagłówki i wiersz nagłówkowy podzielonego pliku nie liczą się już jako powtórzenia, a ustalenie, które porządki celowo zostawiają, jest odnotowywane i pomijane w ocenie, dopóki jego tekst się nie zmieni.
- **Strona bazy wiedzy mówi, co robi:** wiersze optymalizatora wymieniają podział plików tematów i to, że pełny przebieg tylko redaguje tekst; `► plan` pulsuje dla pliku tematu ponad jego limitem; sprzeczność stoi pod ostatnim przeglądem jako twoja do rozstrzygnięcia, a tam, gdzie jest nią wiersz nauki w zasadach, strona wskazuje wiersz `Nauka`, który ją rozstrzyga. Gdy trwa tura Claude, nic na stronie nie pulsuje.
- **Rdzeń bez reguły nauki nie blokuje już strony:** prowadzony start kończy się, gdy jest rdzeń z zasadami. Niebieski wiersz mówi, że Claude uczy się wtedy tylko na prośbę. Po `write`, który niczego nie zapisał, `► zapisz` wraca tylko raz.

- **Kompaktowanie samo, domyślnie włączone:** przy progu mod teraz sam uruchamia `/compact` na końcu tury (`Samo` na stronie kontekstu jest włączone). Wyłącz je, by zamiast tego dostać podpowiedź. Kompaktowanie kosztuje wywołanie podsumowania, a szczegóły przepadają.
- **Domyślnie obowiązują ustawienia tej sesji:** nowa sesja startuje z wybraną opcją `Ta sesja` na stronie kontekstu, więc zmiana zrobiona tam zostaje w tej sesji. Aby zmienić ustawienia także dla nowych sesji, najpierw wybierz `Globalne` albo ustaw je w `/config`.
- **Pomoc strony kontekstu** to mówi.
- **Dieta tokenowa trzyma się folderu projektu:** kiedy zmieniła się opcja, a Claude pracował akurat w podfolderze projektu, mod uznawał ten podfolder za projekt. Strona `Dieta tokenowa` nie mierzyła wtedy żadnych sesji i nie pokazywała nic pominiętego, a pominięte narzędzia wracały do sesji aż do jej ponownego uruchomienia. Mod trzyma się teraz folderu, w którym sesja się zaczęła.
- **Dieta tokenowa, wszystko naraz:** na stronie `Dieta tokenowa` przycisk `► pomiń wszystkie` obok nazwy grupy pomija wszystkie propozycje tej grupy, a `↺ przywróć wszystkie` obok `Pominięte` przywraca je wszystkie.
- **Filmy:** cztery krótkie filmy z angielskim komentarzem pokazują drzewo agentów, bazę wiedzy, stronę kontekstu i Dietę tokenową. README i trzy przewodniki do nich odsyłają.

## 0.2.0 (2026-11-30)

Skille bazy wiedzy, strona optymalizacji, Dieta tokenowa i kompaktowanie z panelu.

- **Skille bazy wiedzy:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` i `/forge-kb-optimize` zakładają, sprawdzają, rozbudowują i dzielą pliki instrukcji, które Claude Code wczytuje do każdej sesji (zob. [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pl.md)).
- **Strona optymalizacji** (`t`): wiersz dla każdej techniki, bazy wiedzy, kontekstu i Diety tokenowej, każdy otwiera własną stronę.
- **Strona bazy wiedzy:** co wczytuje każda sesja, werdykt ostatniego sprawdzenia, przycisk dla każdego skilla, prowadzony start nowej bazy wiedzy, własne limity rozmiaru każdego projektu oraz opcje samodzielnego sprawdzania lub uczenia się (domyślnie wyłączone, bo kosztują tokeny).
- **Dieta tokenowa:** mierzy, co niesie każde żądanie, a czego projekt nigdy nie używa, i jednym naciśnięciem pomija nieużywane narzędzia i serwery MCP (`► pomiń`, `↺ przywróć`). Agent, który ciągle trafia na ten sam błąd, dostaje żółte `↻` i licznik (zob. [TOKEN_DIET.md](TOKEN_DIET.pl.md)).
- **Dowód reguły:** uczenie się pisze mały detektor dla każdej dodanej reguły, a sprawdzenie zgłasza reguły, którym przeczą ostatnie sesje.
- **Kompaktowanie z panelu:** `▾` przed udziałem kontekstu otwiera potwierdzenie, `► kompaktuj teraz`.
- **Kompaktowanie przy progu:** strona kontekstu pokazuje, kiedy kompaktowanie się opłaca. Domyślnie panel daje wskazówkę (`▾` pulsuje, jeden dźwięk i jedno powiadomienie); po włączeniu przełącznika mod kompaktuje sam na końcu tury. Ustawienia mogą być globalne albo własne dla tej sesji.
- **Każda strona ma własną pomoc,** a każda pomoc i strona wyższa niż panel przewija się klawiszami `j` i `k`.
- **Kolory stron:** to, co można nacisnąć, jest cyjanowe ze swoim znakiem; wynik dostaje kolor tego, co znaczy.
- **Biegnące światło pasków** jest bardzo jasnym odcieniem własnego koloru paska, łatwiejszym do zauważenia.
- **Kompaktowanie jest widoczne bez podpinania się pod `session.compact`,** więc hak innej wtyczki na to zdarzenie nie wywołuje już powiadomienia przy każdym kompaktowaniu.
- **Przewodniki** przeniesiono do `docs/` i przetłumaczono na wszystkie 24 języki panelu, README także, z wierszem języków na górze; pomoc strony linkuje przewodnik w języku panelu.

## 0.1.1 (2026-11-23)

Poprawki po teście na żywo pierwszego wydania oraz nowy język.

- **Zmiany motywu docierają do HUD-a od razu.** Wygląd (motyw, ograniczony ruch) jest odczytywany co sekundę, więc `/theme` przekolorowuje Forge HUD w ciągu sekundy zamiast do 10.
- **Wiersz nad promptem** (przy zamkniętym panelu) jest przepisany po wierszu token-weather: słowo pogody, udział kontekstu, sparkline i zmiana w ostatniej turze, z paskiem kontekstu w miejsce pasków token-weather. Gdy na ekranie jest wiersz samego token-weather, nasz ustępuje; część z agentami pokazuje się tylko wtedy, gdy coś pracuje lub czeka.
- **Przewijanie stron klawiaturą zostawia pierścień fokusu na przyciskach przewijania.** Wielokrotne naciskanie `▼` przewija dalej, `+ n więcej` ląduje na `▼`, a pierścień nie skacze już do `✎` wiersza ani do wiersza klawiszy.
- **Nowa opcja, Odstęp** (strona powiadomień i `/config`): czas między dwoma powiadomieniami tego samego rodzaju, `0`, `5`, `10` (domyślnie), `20`, `30` lub `60` s. Wcześniej stałe 30 s, które zbyt długo wstrzymywało drugie „Koniec tury”. Wstrzymanie po stronie hosta podąża za odstępem.
- **Koniec głównej tury powiadamia i brzmi tylko dla tury, którą zacząłeś ty.** Naciśnięcie Esc albo wybudzenie przez zadanie w tle lub zaplanowany prompt kończy turę po cichu.
- **Praca trwająca przez `/clear` lub `/resume` nie jest już tracona.** Trwające przebiegi workflow (w całości, z ich zakończonymi agentami) i trwający agenci przechodzą do nowego drzewa.
- **Agent czekający na twoje pozwolenie pokazuje się teraz jako czekający.** Lista silnika podaje takiego agenta jako działającego przez cały dialog, więc wiersz zachowywał spinner. Teraz wiersz pokazuje żółte, migające `‖` około sekundy po otwarciu dialogu, z wpisem w logu, sonarem i powiadomieniem „Agent czeka”, i wraca do pracy, gdy odpowiesz. W trybie auto decyzje klasyfikatora nie pokazują czekania.
- **Chorwacki** (`hr`) dołącza do języków: razem 24.
- Informacje o wydaniach (ten plik) i wiersz wersji w pomocy.

## 0.1.0 (2026-11-20)

Pierwsze wydanie.

- Boczny panel **Agent Tree // Forge**: agenci sesji jako drzewo na żywo, z nagłówkiem (model, effort, kontekst, limity, advisor, zespół), logiem i wierszem klawiszy.
- Panele wyboru dla głównego modelu, effort i advisora, dla nowych subagentów oraz dla działającego subagenta; wiadomości do subagenta.
- Przebiegi workflow jako jeden wiersz każdy, zwinięty lub rozwinięty; całe drzewo stronami.
- Wygląd Forge HUD z jego ruchem oraz dźwięki sci-fi.
- Powiadomienia (własny kanał użytkownika, powiadomienie Windows tam, gdzie Claude Code go nie ma), każde zdarzenie z własnym przełącznikiem.
- 23 języki, jasny i ciemny motyw, przełącznik ograniczonego ruchu.
- Opcjonalne codzienne sprawdzanie nowszej wersji, wyłączane opcją Automatyczna aktualizacja.
