# Dieta tokenowa

> **Nowość w 0.2.0.** Strona w panelu, która mierzy, co każde zapytanie projektu niesie bez używania, proponuje pominięcie narzędzi, których projekt nigdy nie używa, i oznacza agenta, który wciąż wpada w ten sam błąd. Czyta tylko pliki na twoim komputerze, nie wywołuje żadnego modelu i nie kosztuje tokenów. Zmienia coś tylko wtedy, gdy naciśniesz przycisk na jej stronie. Części, których jeszcze nie zbudowano, wymienia rozdział [Czego jeszcze nie ma](#czego-jeszcze-nie-ma).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Film: Dieta tokenowa, 1 minuta 34 sekundy"></a><br>Film trwający 1:34, z angielskim komentarzem.</p>

Każde zapytanie wysyłane przez Claude Code niesie więcej niż twoją rozmowę: opisy jego narzędzi, listę narzędzi, które może wczytać na żądanie, instrukcje serwerów MCP, listę skilli. Większość jest tam na wypadek, gdyby była potrzebna. W danym projekcie wiele z tego nigdy nie jest.

Dieta tokenowa patrzy, czego sesje projektu naprawdę użyły, porównuje to z tym, co niesie każde zapytanie, i pokazuje różnicę, w tokenach na zapytanie oraz jako koszt tygodniowy. Tam, gdzie dowody są mocne, proponuje pominięcie narzędzia lub serwera MCP w sesjach tego projektu.

Jak to mierzyliśmy i jakie inne sposoby oszczędzania tokenów wypróbowaliśmy, opisuje [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pl.md#dieta-tokenowa).

## Spis treści

- [Gdzie idą tokeny](#gdzie-idą-tokeny)
- [Pierwsze kroki](#pierwsze-kroki)
- [Narzędzia](#narzędzia)
  - [Pomiar](#pomiar)
  - [Kiedy narzędzie jest proponowane](#kiedy-narzędzie-jest-proponowane)
  - [Pomiń, zachowaj, przywróć](#pomiń-zachowaj-przywróć)
  - [Jeśli pominięte narzędzie jednak jest potrzebne](#jeśli-pominięte-narzędzie-jednak-jest-potrzebne)
- [Znak pętli](#znak-pętli)
- [Ustawienia](#ustawienia)
- [Korzyści i wady](#korzyści-i-wady)
- [Strona w panelu](#strona-w-panelu)
- [Dowody dla reguł](#dowody-dla-reguł)
- [Bezpieczeństwo](#bezpieczeństwo)
- [Koszt i dane](#koszt-i-dane)
- [Przykład](#przykład)
- [Czego jeszcze nie ma](#czego-jeszcze-nie-ma)

## Gdzie idą tokeny

- **Każde zapytanie niesie narzędzia sesji.** Opis wbudowanego narzędzia albo, dla narzędzia wczytywanego na żądanie, wiersz na liście takich narzędzi; to samo dla narzędzi każdego serwera MCP; instrukcje serwerów MCP; listę skilli; opisy własnych agentów.
- **Cache promptów czyni to tanim, nie darmowym.** Po pierwszym zapytaniu sesji te części są czytane z cache po ułamku ceny wejścia. Wciąż płaci się za nie przy każdym zapytaniu i zapisuje się je do cache ponownie, ilekroć startuje sesja lub agent albo cache wygasa. Każdy subagent niesie własną kopię.
- **Panel nigdy nie dotyka narzędzi trwającej rozmowy.** Zmiana narzędzi w środku rozmowy zepsułaby jej cache, co kosztuje więcej, niż oszczędza. Pominięte narzędzie znika od następnej sesji albo od następnego kompaktowania rozmowy, gdy cache i tak jest budowany od nowa.
- **Drugie, mniejsze źródło to utknięta tura:** agent, który wciąż od nowa uruchamia to samo polecenie kończące się błędem. Panel ją oznacza, byś mógł wkroczyć. Sam nic z tym nie robi.

## Pierwsze kroki

1. Otwórz stronę optymalizacji panelu klawiszem `t`. Jej wiersz **Dieta tokenowa** pokazuje nieużywaną część, na przykład `~2.4k nieużywanych na zapytanie ▸`.
2. Naciśnij wiersz, by otworzyć jego stronę. Mierzy od nowa, gdy się otwiera; pierwszy pomiar trwa kilka sekund.
3. To wszystko. Strona mierzy sama raz dziennie, chwilę po interaktywnym starcie, i mówi, gdy coś jest warte uwagi: żółte `▲ 2 nowe` na wierszu oraz `▲` obok `t` na drzewie.

Nowy projekt pokazuje `na razie za mało sesji: 1 z 3`, dopóki nie zapisze się trzy sesje interaktywne, i nic nie proponuje, dopóki nie ma poniższych dowodów.

## Narzędzia

### Pomiar

- **Co sesja wczytuje**, pochodzi od samego Claude Code: z listy narzędzi sesji i z rozbicia jej kontekstu, obu czytanych lokalnie, bez zapytania do API.
- **Czego projekt użył**, pochodzi z własnych transkryptów Claude Code dla tego projektu, na tym komputerze: które narzędzia działały, w głównej rozmowie i w każdym subagencie, które skille uruchomiono, które typy agentów.
- **Nieużywane** to to, co sesja wczytuje, a czego nie użyła żadna z 30 najnowszych sesji interaktywnych. Strona pokazuje to w grupach, narzędzia i serwery MCP po kolei, od najcięższych:
  - **narzędzia wbudowane** i **serwery MCP** (serwer liczy się tylko wtedy, gdy żadne jego narzędzie nie działało): te można pominąć;
  - **instrukcje MCP**, **skille** i **typy agentów**: na razie tylko zmierzone.
- **Koszt tygodniowy** to nieużywana część razy zapytania głównej rozmowy z ostatnich siedmiu dni, po cenie odczytu z cache, plus jeden zapis do cache na sesję. Liczy tylko główną rozmowę, więc to dolna granica, i strona tak mówi (`≥ $1.20 tygodniowo · szacunek`).
- Rozmiar, którego Claude Code nie rozbija, jest szacowany z nazwy narzędzia i oznaczony `~`.

### Kiedy narzędzie jest proponowane

Narzędzie jest proponowane do pominięcia tylko przy mocnych dowodach:

- **od jego ostatniego użycia co najmniej 10 sesji interaktywnych w ciągu co najmniej 14 dni** obeszło się bez niego;
- narzędzie rzadkie, ale kosztowne w braku, wymaga trzykrotności tego (`NotebookEdit`: 30 sesji w ciągu 42 dni);
- serwer MCP jest proponowany w całości i tylko wtedy, gdy żadne jego narzędzie nie działało.

Strona prowadzi mały zapis każdej przeczytanej sesji i dnia ostatniego użycia każdego narzędzia, przez 60 dni. Dowody mogą więc obejmować więcej dni niż 30 sesji, które mierzy, i żaden transkrypt nie jest czytany dwa razy. Na świeżej instalacji pierwsza propozycja przychodzi, gdy zbierze się 14 dni historii.

**Nigdy nie proponowane**, jakiekolwiek byłyby dowody: powierzchnia robocza (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), twoje własne narzędzia (`AskUserQuestion`, tryb planowania, lista zadań, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) i sieć (`WebFetch`, `WebSearch`). Brak narzędzia z tej listy od razu pogorszyłby sesję.

### Pomiń, zachowaj, przywróć

Pod każdą propozycją:

- **`► pomiń`** usuwa narzędzie, albo każde narzędzie serwera MCP, z sesji tego projektu. Jest to zapamiętane dla projektu we własnym magazynie panelu; żaden plik nie jest zapisywany, nic w git się nie zmienia.
- **`✕ zachowaj`** zachowuje je, a strona nigdy więcej go nie proponuje. Jego `► pomiń` zostaje, na wypadek zmiany zdania.
- **`► pomiń wszystkie`**, obok nazwy grupy, pomija naraz wszystkie propozycje grupy.

To, co pominięto, pokazuje się pod **Pominięte**, z oszczędnością na zapytanie, a pod każdym jest **`↺ przywróć`**; **`↺ przywróć wszystkie`** obok tej nazwy przywraca je wszystkie. Przywrócone narzędzie wraca i od tej pory jest zachowane.

**Kiedy zaczyna działać:** lista narzędzi sesji zmienia się od razu, przełącznik na stronie też. Trwająca rozmowa zachowuje narzędzia, które już zadeklarowała, do następnego kompaktowania, by jej cache się utrzymał; narzędzie, które tylko wymieniła na liście, znika z listy z krótką notką dla modelu. Nowa sesja startuje bez nich.

### Jeśli pominięte narzędzie jednak jest potrzebne

Sesja już go nie oferuje, a jego wywołanie jest odrzucane z podaniem powodu. Otwórz stronę i naciśnij `↺ przywróć`: następna sesja znów je ma. Wyłączenie **Pomijanie narzędzi** albo całej Diety tokenowej przywraca wszystkie narzędzia naraz. Tak samo wyłączenie moda lub jego usunięcie: to, co pominął, żyje tylko dopóki on działa.

## Znak pętli

- **Co liczy:** ostatnie 40 wywołań narzędzi każdego agenta, także głównej rozmowy. Błąd to wywołanie zakończone błędem, rozpoznawane po pierwszym znaczącym wierszu, z zamaskowanymi ścieżkami, liczbami i adresami, żeby ten sam błąd dało się rozpoznać.
- **Co nie jest błędem:** odmówione pozwolenie, przerwanie (Esc) i wyszukiwanie, które nic nie znalazło (`grep`, `rg`, `findstr`, `diff`, `test` bez wyniku).
- **`↻3`**, żółte, obok nazwy agenta: ten sam błąd wrócił trzy razy w jego ostatnich wywołaniach. Wiersz pod nazwą mówi to słowami: `ten sam błąd 3×`.
- **`chyba utknął`**: ostrzejsze odczytanie, gdy okno jest długie, wiele plików jest edytowanych raz po raz, błędy są częste, a spora ich część się powtarza.
- Znak głównej rozmowy zaczyna się od nowa przy twoim następnym prompcie.
- **Tylko obserwuje.** Nigdy nie zatrzymuje tury ani agenta i nie wysyła żadnej wiadomości. To znak, byś zajrzał do transkryptu agenta i wkroczył.

## Ustawienia

Wszystkie trzy są domyślnie włączone i wszystkie trzy są na górze strony Diety tokenowej oraz w `/config`.

| Ustawienie | Domyślnie | Co robi |
|---|---|---|
| Dieta tokenowa (`tokenDiet`) | wł. | Cała strona: pomiar, propozycje, znak pętli. Wył.: nic nie jest czytane ani mierzone. |
| Znak pętli (`dietLoops`) | wł. | `↻` obok agenta. |
| Pomijanie narzędzi (`dietTools`) | wł. | Propozycje i ich przyciski oraz to, co pominięto. Wył.: nic nie jest proponowane ani pomijane, a to, co pominięto, wraca. |

- **Wyłącz znak pętli**, gdy twoja praca celowo powtarza polecenie kończące się błędem, na przykład długa sesja debugowania, która raz po raz uruchamia ten sam test.
- **Wyłącz Pomijanie narzędzi**, gdy twoja organizacja zarządza narzędziami sesji albo gdy wolisz ich wcale nie zmieniać. Pomiar zostaje.
- **Wyłącz Dietę tokenową**, gdy nie chcesz, by panel w ogóle czytał twoje transkrypty.

## Korzyści i wady

| Co zyskujesz | Ile to może kosztować |
|---|---|
| Mniej tokenów w każdym zapytaniu i w każdym subagencie, za narzędzia, których projekt nigdy nie używa | Pominięte narzędzie, którego późniejsze zadanie by użyło: sesja odrzuca jego wywołanie, dopóki go nie przywrócisz |
| Liczba, ile niesie sesja, według grup, z twojej własnej pracy | Transkrypty są czytane na twoim komputerze (zachowywane są nazwy i liczby, nigdy tekst pracy) |
| Znak, gdy agent raz po raz wpada na tę samą ścianę | Znak tam, gdzie celowo powtarzasz błąd (wyłącz go) |
| Brak wywołania modelu, brak tokenów, nic nie zmienia się bez naciśnięcia | Pierwsza propozycja dopiero po dwóch tygodniach historii |

## Strona w panelu

<p align="center"><img src="hud-diet.gif" width="440" alt="Dieta tokenowa w Forge HUD: cztery nowe propozycje na stronie optymalizacji, potem jej strona; serwer i narzędzie zostają pominięte, a narzędzie zostaje przywrócone"></p>

- **Wiersz strony optymalizacji:** `Dieta tokenowa   ~2.4k nieużywanych na zapytanie ▸`; podczas pomiaru spinner; żółte `▲ 2 nowe` dla propozycji, których jeszcze nie widziałeś, a jego `▸` pulsuje, gdy nic innego na stronie nie pulsuje.
- **Strona Diety tokenowej**, od góry:
  - trzy przełączniki, każdy z wierszem o sobie;
  - **Narzędzia:** `Tu nieużywane` w tokenach na zapytanie, szacunek tygodniowy, grupy z narzędziami i serwerami po kolei, każda propozycja z `► pomiń   ✕ zachowaj`, zachowana z `zachowane`, oraz `► pomiń wszystkie` obok grupy z propozycjami;
  - **Pominięte**, z `↺ przywróć wszystkie` obok oraz `↺ przywróć` pod każdym;
  - **Zmierzono:** sesje i dni, na których to się opiera, oraz kiedy zmierzono;
  - notka.
- **Na drzewie:** `↻n` obok agenta oraz `▲` obok `t`, gdy czekają nowe propozycje.
- **`h` na stronie** otwiera jej pomoc, która objaśnia każdy wiersz, znak i przycisk.

## Dowody dla reguł

Uczenie bazy wiedzy może teraz nadać regule o poleceniu lub środowisku **detektor**, a przegląd bazy wiedzy liczy, jak często takie reguły się pojawiły, sprawdziły albo zostały podważone w twoich sesjach. Reguła, której sesje ostatnio przeczyły, jest oznaczona `▲` na stronie bazy wiedzy. To część narzędzi bazy wiedzy: zobacz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pl.md#dowody-dla-reguł).

## Bezpieczeństwo

Czego Dieta tokenowa nigdy nie robi:

- **nie wywołuje modelu** ani nie zużywa tokenu;
- **nie zmienia niczego bez naciśnięcia:** nigdy sama nie pomija narzędzia;
- **nie dotyka narzędzi trwającej rozmowy**, co zepsułoby jej cache;
- **nie zapisuje pliku dla narzędzi**, nie rusza twoich własnych reguł pozwoleń ani git;
- **nie zatrzymuje tury ani agenta** i nie wysyła im wiadomości;
- **nie pomija powierzchni roboczej, twoich własnych narzędzi ani sieci.**

## Koszt i dane

- **Jest darmowa.** Nie wywołuje żadnego modelu.
- **Co czyta:** transkrypty Claude Code projektu, w którym jesteś, w `~/.claude/projects/` (albo `CLAUDE_CONFIG_DIR`), tylko nową część każdego od ostatniego odczytu; listę narzędzi sesji i rozbicie jej kontekstu, oba lokalne.
- **Co zachowuje,** we własnym magazynie panelu na tym komputerze (`~/.claude/plugins/store/`): dla każdej z 30 najnowszych sesji nazwy narzędzi, skilli i typów agentów, których użyła, oraz jej zapytania na dzień; zapis z ostatnich 60 dni (dzień każdej sesji, dzień ostatniego użycia każdego narzędzia); ostatni pomiar; co pominąłeś, zachowałeś i widziałeś. Nigdy tekstu twojej pracy.
- **Nic nie opuszcza twojego komputera.**
- **Aby ją usunąć:** wyłącz Dietę tokenową; to, co zachowuje, jest usuwane wraz z magazynem moda.

## Przykład

Na komputerze, na którym ją zbudowano, jeden projekt zmierzono przy pierwszym uruchomieniu na żywo:

- nieużywane, na zapytanie: **~15.6k tokenów**: 21 narzędzi wbudowanych (~3.6k), 15 serwerów MCP (~2.1k), instrukcje 5 serwerów MCP (~2.2k), 46 skilli (~7.7k);
- koszt tygodniowy, po cenie odczytu z cache, samej głównej rozmowy: **co najmniej $13**;
- pomiar przeczytał 362 MB transkryptów w około dwie sekundy.

To liczby jednego komputera, podane jako przykład: twoje zależą od zainstalowanych narzędzi, serwerów MCP i skilli oraz od tego, jak pracujesz. Pomiary stojące za Dietą tokenową są w [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pl.md#dieta-tokenowa).

## Czego jeszcze nie ma

- **Pomijanie skilli, instrukcji MCP lub typów agentów:** tylko zmierzone.
- **Dźwięk lub powiadomienie dla znaku pętli** oraz gotowa wiadomość do utkniętego agenta: odtworzenie naszych własnych sesji znalazło zbyt mało utkniętych tur, by to uzasadnić, więc zbudowano tylko znak.
- **Fakty o środowisku wyuczone z błędów** (na przykład brakujący program i działająca forma): zaplanowane, ale zbyt rzadkie w naszych własnych sesjach, by na razie je budować.
- **Tryb automatyczny**, który pomija narzędzie bez naciśnięcia: niezaplanowany.
