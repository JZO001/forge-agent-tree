# Optymalizacja tokenów

Pracujemy nad sposobami, by w Claude Code zużywać mniej tokenów bez pogarszania odpowiedzi. Ta strona otwarcie opisuje każdą technikę, żeby każdy mógł sprawdzić nasze twierdzenia:
- co zrobiliśmy;
- co zmierzyliśmy;
- ile to kosztowało;
- co poszło źle.

Metody są pisane dla dowolnego projektu. Liczby pochodzą z projektów, które mierzyliśmy, i są oznaczone jako przykłady.

| Technika | Stan |
|---|---|
| [Optymalizacja bazy wiedzy](#optymalizacja-bazy-wiedzy) | **W modzie od 0.2.0.** Cztery skille i strona w panelu zakładają bazę wiedzy projektu, sprawdzają ją, utrzymują na bieżąco i optymalizują (zobacz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pl.md)). Test zachowania na prawdziwych zadaniach programistycznych wykazał, że podział jest bezpieczny dla jakości, a jego oszczędność zależała od projektu ([Przykład 4](#przykład-4-testy-zachowania-na-prawdziwych-zadaniach-programistycznych-listopad-2026)), zaś tydzień prawdziwej pracy po podziale tego repozytorium zaoszczędził 20% jej kosztu ([Przykład 5](#przykład-5-tydzień-prawdziwej-pracy-po-podziale-listopad-2026)), więc optymalizator szacuje bilans, zanim podzieli ([Bilans optymalizatora](#bilans-optymalizatora)). Opisana niżej metoda działa też ręcznie. Nic, co kosztuje tokeny, nie rusza, dopóki go nie uruchomisz albo nie włączysz jednej z dwóch opcji, które są domyślnie wyłączone. |
| [Dieta tokenowa](#dieta-tokenowa) | **W modzie od 0.2.0.** Strona w panelu mierzy, co każde zapytanie niesie, a sesje projektu nigdy tego nie używają, proponuje pominięcie nieużywanych narzędzi i serwerów MCP po naciśnięciu i oznacza agenta, który wciąż wpada w ten sam błąd (zobacz [TOKEN_DIET.md](TOKEN_DIET.pl.md)). Nie wywołuje żadnego modelu i nie kosztuje tokenów. |
| [Kompaktowanie przy progu](#kompaktowanie-przy-progu) | **W modzie od 0.2.0.** Na końcu tury, gdy kontekst osiągnął próg (domyślnie 50%) i urósł o 200k tokenów ponad ostatnią podstawę, panel kompaktuje sam (domyślnie włączone od 0.2.1) albo, po wyłączeniu tego przełącznika, mówi, że kompaktowanie się opłaca (zobacz [CONTEXT.md](CONTEXT.pl.md)). Odtworzenie prawdziwych transkryptów oszacowało oszczędność przy 50% na 15–18% kosztu głównych rozmów, przed tym, co kompaktowanie traci. |
| [Wskazówki delegowania: model i effort dla podzadań](#wskazówki-delegowania-model-i-effort-dla-podzadań) | **Badania, zakończone.** Zmierzono trzy kroki (listopad 2026). Model stosuje się do wskazówki, gdy deleguje, ale rzadko deleguje, a przy zadaniach z jednego promptu delegowanie nic nie oszczędziło. Przy pytaniach wyszukiwawczych mały model na średnim effort zmieścił się w naszej poprzeczce wobec dużego przy 3% kosztu. W teście A/B na realistycznych zadaniach model delegował raz na 60 sesji, a kosztu nie obniżyła ani wskazówka, ani routing przez moda ([Co pokazał test A/B](#co-pokazał-test-ab)). Nic nie jest zbudowane. |

## Optymalizacja bazy wiedzy

### Problem

Claude Code wczytuje plik instrukcji projektu do **każdej** sesji: `CLAUDE.md`, a przez niego `AGENTS.md`. Każdy subagent ogólnego przeznaczenia i każdy agent workflow wczytuje go ponownie. Taki plik rośnie wraz z projektem, aż większość dotyczy tylko kilku zadań. W pierwszym repozytorium, które mierzyliśmy, urósł do 91 KB, około 30 000 tokenów, wczytywanych do każdej sesji i każdego agenta.

### Podejście

- **Mały rdzeń**, którego potrzebuje każde zadanie, zostaje w pliku instrukcji.
- **Pliki tematów** (`AI/*.md`) przejmują resztę, jeden temat na plik.
- **Mapa** w rdzeniu podaje dla każdego pliku tematu zadania, przed którymi jego przeczytanie jest obowiązkowe.
- **„Always”** (zawsze): kilka reguł, których musi przestrzegać każde zadanie i które przecinają tematy, dostaje w rdzeniu jednowierszowe streszczenie ze wskazaniem ich pliku.

Jak skille moda to zakładają i utrzymują w formie, opisuje [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pl.md). Ten rozdział obejmuje jeszcze dwie rzeczy:
- metodę przenoszenia istniejącego, rozrośniętego pliku instrukcji do tego układu, bez utraty czegokolwiek;
- jak poznać, czy przeniesienie się opłaciło.

### Metoda

1. **Kopia zapasowa.** Każde uruchomienie najpierw kopiuje pliki, których dotknie. Pliki instrukcji często są ignorowane przez git albo niezatwierdzone, więc na git nie można liczyć w ich przywracaniu.
2. **Inwentarz przed.** Rozbij bazę wiedzy na atomowe pozycje, każda to reguła, decyzja, fakt, lekcja, procedura lub odnośnik. Każda pozycja ma:
   - jednozdaniowe sformułowanie;
   - siłę: must, should lub info;
   - dokładny cytat ze źródła, z jego wierszem;
   - datę, kto zdecydował i powód, gdy tekst je podaje.

   Skrypt sprawdza, że każdy cytat istnieje dosłownie w źródle i że każdy nagłówek i akapit jest pokryty.
3. **Faza 1: przeniesienie dosłowne.** Sekcje przechodzą do plików tematów bez zmian. Nowym tekstem są tylko mapa rdzenia, jego jednowierszowe streszczenia („Always”) i jego reguły pracy. Następnie skrypt sprawdza, że każdy niepusty wiersz starego pliku wciąż istnieje, niezmieniony, w nowych plikach.
4. **Porównanie po.** Ponieważ przeniesienie jest dosłowne, zacytowany wiersz każdej pozycji można znaleźć mechanicznie. Jej warunek wczytania pochodzi z mapy:
   - **zostaje w rdzeniu:** wczytywana zawsze;
   - **zdegradowana:** wczytywana tylko na swój wyzwalacz;
   - **nieosiągalna:** żaden wyzwalacz do niej nie prowadzi;
   - **utracona.**
5. **Faza 2: zagęszczanie, ostrożnie.**
   - **Co znika:** powtórzenia, przestarzały tekst, odwołania do sekcji samym jej tytułem i rozwlekłość.
   - **Co zostaje:**
     - decyzja projektowa, nawet gdy kod ją realizuje, bo kod nie pokazuje, że jest wymogiem;
     - każda reguła, liczba, warunek, powód i data.
   - **Dziennik zmian:** każda zmiana trafia do niego, z rodzajem, starym tekstem słowo w słowo, nowym tekstem i dlaczego.
   - **Kontrola:** skrypt sprawdza, że każdy wiersz starych plików albo wciąż tam jest, albo jest wyjaśniony w dzienniku. Następnie odtwarza dziennik: każda zapisana zmiana, zastosowana do starego tekstu, musi dać dokładnie nowy tekst.
6. **Egzamin wiedzy.** Te same pytania idą do starej i nowej bazy wiedzy, by zobaczyć, czy model wciąż znajduje i stosuje reguły (szczegóły niżej).
   - Opłaca się po podziale.
   - Po zagęszczaniu uruchamiaj go tylko na plikach, które skurczyły się o co najmniej 10%.

#### Egzamin wiedzy

- **Pytania z dawnego inwentarza:** kilka o rdzeniu i o każdym pliku tematu. Nasz pierwszy egzamin miał 60 pytań, 8 o rdzeniu i 4 na każdy plik tematu.
  - **Pytania scenariuszowe** (44 z 60): realistyczne małe zadanie, którego właściwa odpowiedź zależy od reguły, bez jej nazywania. Na przykład: „dodajesz `started 3m ago` do wiersza agenta: jakiego koloru są `3m` i `ago`?”
  - **Pytania na przypomnienie** (16 z 60).
  - Każde pytanie ma klucz odpowiedzi i warunek „błędne, jeśli”.
- **Dwie piaskownice.** Obie to lokalne klony repozytorium bez remote. W jednej jest stary plik instrukcji, w drugiej nowy rdzeń i pliki tematów.
- **Świeże sesje headless.** Każde pytanie idzie w nowej sesji `claude -p` w każdej piaskownicy, dwa razy:
  - dostępne są tylko narzędzia Read, Grep i Glob;
  - bez serwerów MCP i bez zapisanej sesji.

  Log sesji pokazuje, które pliki tematów model przeczytał.
- **Ocena w ciemno.** Osobna sesja w neutralnym folderze ocenia cztery odpowiedzi na każde pytanie wobec klucza. Widzi je pod pomieszanymi etykietami i nigdy nie dowiaduje się, która baza wiedzy napisała którą.
- **Regresja:** stara baza wiedzy ma średnio co najmniej o pół punktu lepszy wynik, licząc zaliczenie jako 1, częściowe jako 0.5, a niezaliczone jako 0.

### Szacowanie oszczędności

Oszczędność można oszacować przed podziałem, z własnej historii projektu, bez wywołania modelu. Claude Code trzyma lokalny transkrypt każdej sesji (`~/.claude/projects/<project>/`). Każde zapytanie do modelu w nim zapisuje swoje tokeny:
- zapisane do cache promptów;
- odczytane z niego;
- wejście spoza cache;
- wyjście.

Szacunek odtwarza tę minioną pracę tak, jakby obowiązywał mniejszy rdzeń.

- **Różnica na wczytanie (Δ):** o ile mniej tokenów niesie część wczytywana zawsze. Rozmiary plików dają darmowy szacunek; dwa krótkie uruchomienia headless, po jednym na układ, to mierzą.
- **Które zapytania niosą plik instrukcji:**
  - wczytują go sesja główna, subagenci ogólnego przeznaczenia i agenci workflow;
  - wbudowani agenci wyszukiwania (jak Explore i Plan) i agenci przewodnicy go nie wczytują.
- **Zapisany czy odczytany:**
  - Przy zimnym starcie plik jest zapisywany do cache. Obejmuje to nową sesję lub agenta, pierwsze zapytanie po kompaktowaniu i wygasły cache. Przy godzinnym czasie życia zapis kosztuje dwukrotność ceny wejścia.
  - Przy każdym innym zapytaniu jest odczytywany, po niewielkim ułamku ceny wejścia.
  - Użycie każdego zapytania pokazuje, które z tych.
- **Advisor** czyta przekazany transkrypt bez cache, więc każda konsultacja płaci za plik po cenie wejścia modelu advisora.
- **Co wraca:**
  - Pliki tematów, które zadanie czyta, zostają w reszcie tego kontekstu.
  - Ich czytanie może wymagać dodatkowych tur, a każda dodatkowa tura czyta ponownie cały kontekst.

**Bez historii** (nowy projekt albo plik instrukcji skopiowany z innego projektu) nie ma czego odtwarzać. Przegląd pokazuje wtedy:
- zysk na zdarzenie: zapytanie z cache, zimny start, nowy agent, konsultacja advisora;
- ogólne przykładowe sesje, opisane jako przykłady.

Mówi też, że dane projektu jeszcze nie istnieją i że prawdziwy szacunek warto uruchomić po kilku dniach pracy.

#### Przykład: pierwsze repozytorium

To projekcja, nie pomiar. Bierze dwa dni pracy nad repozytorium przed podziałem ($497 po cenach API) i przelicza je z rozmiarami plików po nim.

| Przeczytanych plików tematów na kontekst | Oszczędność netto | Pozostaje dodatnia, dopóki odczyty dodają mniej niż |
|---|---|---|
| żaden (górna granica) | 6.0% | 12.8% więcej tur |
| 2 | 5.0% | 10.7% więcej tur |
| 4 | 4.0% | 8.6% więcej tur |
| wszystkie 13 | −0.2% | nigdy: przegrywa nawet bez dodatkowych tur |

- **Górna granica w tokenach:**
  - o 18% mniej zapisanych do cache;
  - o 6.5% mniej odczytanych z niego;
  - o 6.8% mniej wejścia advisora spoza cache.
- **Długie sesje główne zyskują niewiele.** Ich kontekst sięga setek tysięcy tokenów, więc 30 000 mniej to mały udział, a odczyty z cache są tanie.
- **Najwięcej zyskują zimne starty:** nowi agenci, uruchomienia headless, wygasły cache. W krótkich uruchomieniach headless egzaminu nowy układ kosztował 44% mniej na pytanie.
- **Czytanie każdego pliku tematu przegrywa.** Podział opłaca się tylko wtedy, gdy wyzwalacze są precyzyjne.
- **Netto zależy od dwóch rzeczy, których jeszcze nie zmierzono na prawdziwej pracy:**
  - ile plików tematów czyta kontekst;
  - ile tur to dodaje.

  Późniejszy pomiar na prawdziwych sesjach z nowym układem zastąpi te założenia. Jak każdy szacunek tutaj, uruchamia się tylko na twoją prośbę. Tydzień po podziale tak się stało: [Przykład 5](#przykład-5-tydzień-prawdziwej-pracy-po-podziale-listopad-2026).

### Czego się nauczyliśmy (i co musi robić narzędzie)

1. **Najpierw przenieś dosłownie, zagęszczaj później.** Przeniesienie dosłowne można skryptem udowodnić jako bezstratne: 502 z 502 wierszy w naszym pierwszym podziale. Przeformułowania nie da się tak udowodnić, więc idzie drugie, z dziennikiem zmian, po zatwierdzeniu pierwszej fazy.
2. **Zawsze rób kopię zapasową.** W naszym pierwszym projekcie pliki instrukcji były ignorowane przez git, więc git by ich nie przywrócił.
3. **Daj oceniającym inwentarza jedną miarę.**
   - Nasza szóstka oceniających, każdy na własnym wycinku, oznaczyła jako „must” od 12% do 85% podobnego tekstu opisowego, więc liczb nie dało się porównać.
   - Ponowna ocena wszystkiego w jednym przebiegu, z jedną miarą i wspólnymi przykładami, to naprawiła: 703 must, 4 should, 254 info.
4. **„0 nieosiągalnych” niczego nie dowodzi,** gdy mapa i pliki pochodzą z tej samej listy: każdy plik jest osiągalny z konstrukcji. Tylko testy zachowania pokazują, czy wyzwalacz zadziała dla prawdziwego zadania.
5. **Sprawdzaj wiersze streszczeń.** Jednowierszowe streszczenia rdzenia to nowy tekst. Dwa z naszych pierwszych siedmiu były niedokładne wobec źródła. Reguły, które przekręciły:
   - nazw modeli i znaków się nie tłumaczy;
   - trzy znaki pogody to znany wyjątek od reguły jednej komórki.
6. **Nazywaj wyzwalacz tematem, nie tylko plikami.**
   - Nasz egzamin znalazł dwa wyzwalacze, które nazywały pliki, ale nie temat. Pytanie o logowanie powiadomień nigdy nie otworzyło pliku powiadomień, więc model nie znał reguły zakazującej właśnie tego hooka.
   - Poszerzenie obu wyzwalaczy to naprawiło.
   - Dla reguły przekrojowej, której złamanie jest kosztowne, jednowierszowe streszczenie „Always” w rdzeniu działało nawet tam, gdzie plik tematu nie został otwarty.
7. **Pojedynczy wynik może ukryć lukę w wiedzy.**
   - Przy jednym pytaniu obie wersje nie przeszły ścisłego klucza. Ale stara zacytowała zakazującą regułę i zgłosiła konflikt, a nowa tej reguły w ogóle nie znała.
   - Oceniaj osobno dwie rzeczy: czy odpowiedź **zna** regułę i czy się **stosuje**.
   - Gdy zadanie koliduje z regułą, zgłoszenie konfliktu i zapytanie liczy się jako poprawne.
8. **Egzamin znajduje też rozjazd między bazą wiedzy a kodem.**
   - W naszym egzaminie nowa wersja otworzyła test i podała, co naprawdę robi: testuje 7 szerokości. Plik instrukcji mówił „każda szerokość od 36 do 120”, a stara wersja to powtarzała.
   - Wyglądało to na regresję. To była błędna reguła i poprawiliśmy tekst.
   - Narzędzie musi zgłaszać takie przypadki jako osobną kategorię: baza wiedzy i kod się nie zgadzają.
9. **Ocenianie jest szumne.** Ta sama odpowiedź została raz oceniona „zaliczone”, a raz „częściowe”, zależnie od odpowiedzi ocenianych obok. Powtarzaj każde pytanie, co najmniej dwa razy na wersję, i licz regresję tylko wtedy, gdy jest spójna.
10. **Runner musi dokładnie respektować budżet.**
    - Nasze pierwsze ponowne uruchomienie liczyło koszt wcześniejszych uruchomień dwa razy i zatrzymało się po jednym uruchomieniu. Naprawiliśmy to.
    - Uruchamianie wszystkich pierwszych prób przed jakąkolwiek drugą sprawia, że zatrzymanie budżetu wciąż zostawia każde pytanie z jedną odpowiedzią w obu wersjach.
11. **Eksperymentuj w piaskownicy.** Używaj lokalnych klonów bez remote, bez serwerów MCP i narzędzi tylko do odczytu, żeby żadna sesja testowa nie mogła niczego wypchnąć, opublikować ani nigdzie zapisać.
12. **Subagenci nie zastąpią świeżych sesji.**
    - Subagent pracuje w folderze rodzica, dostaje instrukcje tak jak rodzic i dziedziczy jego ramę.
    - Tylko osobna sesja headless pokazuje, jak nowa sesja zachowuje się z daną bazą wiedzy, i tylko ona podaje dokładne tokeny i koszt.
13. **Bądź uczciwy co do oszczędności.**
    - W głównej rozmowie plik instrukcji jest czytany z cache, co kosztuje ułamek centa na zapytanie, więc oszczędność tam jest mała.
    - Jest większa tam, gdzie startuje wielu agentów albo cache stygnie, a każda sesja zyskuje miejsce w kontekście.
    - Nie obiecujemy poprawy jakości.
    - Na subskrypcji nie umiemy powiedzieć, o ile wolniej zużywa się limity.
14. **Duży zysk daje podział. Zagęszczanie to korekta.**
    - W obu mierzonych projektach podział zmniejszył tekst wczytywany zawsze o 86% i 69%.
    - Staranne zagęszczanie zyskało 0.6% i 2.2%.
    - Jego wartością jest poprawność: znikają przestarzały tekst, sprzeczności i błędne odwołania.
15. **Pracuj więc w tej kolejności:**
    1. przegląd;
    2. podział, gdy rdzeń przekracza limit rozmiaru, a duża jego część należy tylko do jednego tematu;
    3. potem porządki, ręcznie lub z prowadzeniem.
16. **Za wiersz mapy płaci się w każdej sesji.** Daj mu tylko plik i jego wyzwalacz. W jednym z naszych podziałów opis w każdym wierszu kosztował 6 KB za siedem wierszy.
17. **Odtwarzaj dziennik zmian.** Kontrola wierszy przeoczy zmianę, która biegnie przez wiele wierszy. Zastosowanie każdej zapisanej zmiany do starego tekstu musi dać dokładnie nowy tekst.
18. **Podział nie zaszkodził jakości na prawdziwych zadaniach programistycznych.** W 22 prawdziwych zadaniach i 44 krótkich pytaniach w dwóch projektach wersja z podziałem łamała najwyżej 0.25 reguły więcej na uruchomienie i nigdy nie przeoczyła reguły w sposób spójny. Dwa jej wyzwalacze nie zadziałały dla zadania, które powinny były objąć; zaostrzyliśmy je, a ponowne uruchomienie przeczytało oba pliki.
19. **To, czy podział oszczędza pieniądze, zależy od tego, co zadanie czyta z powrotem.** Oszczędnością jest to, co opuszcza rdzeń; kosztem to, co zadanie czyta z powrotem, plus tura za każdy przeczytany plik. Gdzie z rdzenia odeszło 136 KB, prawdziwe zadania kosztowały 20% mniej. Gdzie odeszło 35 KB, a dwa małe pliki z tego były czytane w każdym uruchomieniu, kosztowały 15% więcej.
20. **Trzymaj w rdzeniu to, czego potrzebuje większość zadań, a małe pliki czytane razem połącz w jeden.** Mały plik, który czyta każde zadanie, nic nie oszczędza: i tak ląduje w kontekście, a do tego kosztuje turę.

### Przykład 1: pierwszy podział (to repozytorium, listopad 2026)

> To repozytorium trzyma swoje pliki instrukcji, pliki tematów i folder roboczy optymalizacji lokalnie (ignorowane przez git), więc wymienione tu pliki nie są na GitHubie. To nietypowe: większość projektów dzieli się bazą wiedzy w repozytorium, a init moda robi tak domyślnie.

Wszystkie liczby pochodzą z jednego repozytorium, Claude Opus 5.5 przy ustawieniach użytkownika i cenach API. Na subskrypcji ta sama praca jest zamiast tego liczona do limitów użycia.

| | Przed | Po |
|---|---|---|
| Plik instrukcji wczytywany zawsze | 91 340 bajtów | 12 740 bajtów (rdzeń) i 13 plików tematów po 3–11 KB |
| Tokeny promptu minimalnego uruchomienia headless | 71 962 | 42 031 (**29 931 mniej na wczytanie**) |
| Wynik egzaminu, po poprawkach z powyższych lekcji | 0.96 | **1.00** |
| Koszt egzaminu na pytanie (średnia) | $0.214 | **$0.12** (44% mniej), przy 5.5 tury zamiast 3.1 |

- **Liczba tokenów promptu to brutto górny pułap.** Pochodzi z jednego uruchomienia po każdej stronie. Oszczędność netto na wczytanie to około 29 900 tokenów minus to, co zadanie czyta z plików tematów.
- **Claude Code zapisuje cache promptów z godzinnym czasem życia.** Na Opus 5.5 kosztuje to $8 za milion tokenów, dwukrotność ceny wejścia. Koszt uruchomienia zgadzał się z tym co do centa. Zimny start kosztuje więc około $0.24 mniej z mniejszym rdzeniem.
- **Model czytał plik tematu, do którego należało pytanie, w 74–76% uruchomień.** Gdy nie czytał, najczęściej i tak odpowiadał poprawnie z rdzenia lub z kodu.
- **60 pytań egzaminu to krótkie zadania pytanie-odpowiedź.** Długa sesja robocza może pokazać inną proporcję.

**Ile kosztowało dojście do tego:**
- **Inwentarz:** sześciu równoległych agentów, łącznie około 796 000 tokenów, więcej niż nasz wcześniejszy szacunek dla całego przebiegu.
- **Ponowna ocena siły w jednym przebiegu:** około 164 000 tokenów.
- **Napisanie egzaminu:** około 203 000 tokenów.
- **Dwa uruchomienia pomiarowe:** $0.62.
- **Egzamin:** około $45, licząc uruchomienia, ocenianie, test dymny i błędną próbę ponownego uruchomienia, którą odrzuciliśmy.

**Jednorazowy koszt inwentarza i egzaminu jest realny.** Czy optymalizacja zwraca swój koszt, trzeba zmierzyć na prawdziwej pracy, a nie zakładać; tydzień takiej pracy mierzy [Przykład 5](#przykład-5-tydzień-prawdziwej-pracy-po-podziale-listopad-2026).

### Przykład 2: zagęszczanie tej samej bazy wiedzy (listopad 2026)

Dwa dni po podziale baza wiedzy urosła do 115 KB. Przeprowadziliśmy na niej fazę 2, ostrożnie, jak opisuje [metoda](#metoda), w kopii w piaskownicy: jedno wywołanie modelu na plik, każde zwracało nowy tekst i jego dziennik zmian.

Co z tego wyszło:
- **44 zmiany:** 16 odwołań nazywa teraz plik, 14 powtórzeń stało się wskazaniem pliku, który zawiera regułę, 9 przestarzałych fragmentów i 5 rozwlekłych.
  - Jeden z przestarzałych fragmentów był prawdziwym błędem w rdzeniu: wciąż liczył języki sprzed dodania jednego.
- **Tylko 0.6% mniejsza** (654 bajty ze 114 KB). Rdzeń w ogóle się nie skrócił. Zysk to jakość, nie tokeny.
- **Przegląd bazy wiedzy to przewidział.** Ten przegląd to teraz skill `forge-kb-check` (zobacz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pl.md)). Jego ocena rdzenia brzmiała „uporządkować ręcznie”, nie „podzielić” ani „zagęścić”.
- **W 28 z 1 162 pozycji inwentarza dotknięto sformułowania.** Niezależny przebieg znalazł 27 z nich w nowym tekście, przeformułowane lub scalone. 28. było zdaniem historii, usuniętym celowo i zapisanym w dzienniku. Żadna reguła nie została osłabiona.
- **Pominęliśmy pełny egzamin.** Wedle naszej własnej reguły uruchamia się go tylko na plikach, które kurczą się o co najmniej 10%, a żaden się nie skurczył.
- **Koszt:** $7.90 (inwentarz tego, co dodano od podziału, $1.45, zagęszczanie $5.56, niezależna kontrola $0.89).

**Czego się nauczyliśmy:** zagęszczanie świeżo podzielonej, ręcznie utrzymywanej bazy wiedzy daje niewiele. Spodziewaliśmy się, że opłaci się w takiej, która długo rosła bez kontroli. W drugim, większym projekcie też się nie opłaciło (niżej).

### Przykład 3: drugi, większy projekt (listopad 2026)

Spróbowaliśmy tych samych kroków na kopii drugiego, większego projektu. Jest prywatny, więc podajemy tu tylko liczby; jego pliki, inwentarze i raporty zostają w piaskownicy. Jego główny plik instrukcji urósł do 50.8 KB, 3.3 razy tyle co domyślny limit rozmiaru 15 KB. Jego pliki tematów zawierały jeszcze 1.56 MB.
- **Faza 1 na rdzeniu** (przeniesienie dosłowne do nowych plików tematów):
  - Mapa podziału pochodziła z dwóch uruchomień przeglądu bazy wiedzy, scalonych i rozstrzygniętych jednym wywołaniem modelu. Potem skrypt przeniósł tekst.
  - **Rdzeń spadł z 50.8 KB do 15.5 KB (−69%).** Siedem nowych plików tematów przejęło resztę, a kontrola wierszy znalazła wszystkie 368 wierszy.
  - Ocena przeglądu zmieniła się z „podzielić dalej” na „uporządkować”.
- **Błąd po drodze.** W naszej pierwszej próbie rdzeń wyszedł 19.3 KB, ponieważ każdy nowy wiersz mapy niósł długi opis: 6 KB za siedem wierszy. Za wiersz mapy płaci się w każdej sesji, więc teraz niesie tylko tytuł i wyzwalacz.
- **Faza 2, ostrożnie, na jednym 25 KB pliku tematu: tylko 2.2% mniejszy.**
  - 7 zmian: 3 powtórzenia i 4 przestarzałe fragmenty. Jeden z nich był prawdziwą sprzecznością: stara reguła wobec późniejszej decyzji, którą przegląd też zgłosił. Późniejsza decyzja została, a zmianę zapisano w dzienniku.
  - Z 216 pozycji inwentarza tego pliku w 9 dotknięto sformułowania: 7 jest na miejscu, a 2 usunięto celowo.
- **Lepsza kontrola.** Nasza kontrola wierszy oznaczyła 3 wiersze jako niezapisane w dzienniku. Zmienił się tylko koniec każdego, a zapisana zmiana biegła przez kilka wierszy. Teraz więc odtwarzamy też dziennik. Dał dokładnie nowy tekst, tu i dla wszystkich 14 plików pierwszego repozytorium.
- **Koszt:** $4.73 (mapa podziału $1.06, przegląd $0.45, faza 2 $3.22).

**Co pokazują oba projekty:**
- podział dał duży zysk: −69% tekstu wczytywanego zawsze tutaj, −86% w pierwszym repozytorium;
- staranne zagęszczanie zyskało w obu mało tokenów (0.6% i 2.2%).

Lekcje od 14 do 17 powyżej pochodzą z tych dwóch projektów.

### Przykład 4: testy zachowania na prawdziwych zadaniach programistycznych (listopad 2026)

Egzamin z Przykładu 1 zadawał krótkie pytania. Ten test dał obu układom tej samej bazy wiedzy prawdziwe zadania programistyczne: ten sam commit, ten sam prompt, Claude Opus 5.5 przy effort high, każde zadanie dwa razy na układ, każde uruchomienie w świeżej sesji headless we własnym worktree gita.

- **Dwa układy:**
  - **jeden plik:** rdzeń z każdym plikiem tematu dołączonym dosłownie; kontrola wierszy dowiodła, że każdy wiersz tam był;
  - **podział:** rdzeń z mapą i pliki tematów obok.
- **Co mierzyliśmy:**
  - **Czy działa:** własne kontrole projektu (tu sprawdzenie typów, walidacja i 711+ testów; w drugim projekcie jego build i testy).
  - **Czy przestrzegał reguł:** lista 8 do 12 reguł na zadanie, napisana przed uruchomieniami, oceniana przez wywołanie modelu w ciemno, które widziało diffy pod losowymi literami.
  - **Ile kosztowało,** i największy kontekst uruchomienia.
  - **Które pliki tematów przeczytał.**
- **Regułę werdyktu ustalono z góry.** Podział „opłaca się”, jeśli łamie najwyżej 0.5 reguły więcej na uruchomienie, nigdy nie przeoczy reguły w sposób spójny (złamana w obu jego uruchomieniach, podczas gdy wersja z jednym plikiem nie złamała jej w żadnym), działa nie gorzej i kosztuje nie więcej.

| | To repozytorium | Drugi projekt |
|---|---|---|
| Rdzeń, jeden plik / podział | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Opuściło rdzeń | 136 KB | 35 KB |
| Krótkie pytania (koszt) | −44% (egzamin, Przykład 1) | −18%; każdy układ dał 1 słabszą odpowiedź z 22 |
| Prawdziwe zadania | 3 zadania × 2 układy × 2 uruchomienia | 2 zadania × 2 układy × 2 uruchomienia |
| Prawdziwe zadania, koszt | **−20%** | **+15%** |
| Prawdziwe zadania, największy kontekst | −29% | +9% |
| Złamane reguły na uruchomienie, podział minus jeden plik | +0.17 | +0.25 |
| Spójne przeoczenia | brak | brak |
| Działa | wszystkie 12 uruchomień przeszło każdą kontrolę | każde uruchomienie ocenione „dobre” |
| **Werdykt** | **opłaca się** | **nie opłaca się, samym kosztem** |

**Dlaczego koszt się odwrócił:**
- W tym repozytorium zadanie czytało 4 lub 5 plików tematów, 27–46 KB, znacznie mniej niż 136 KB, które podział zabrał z rdzenia.
- W drugim projekcie z rdzenia odeszło tylko 35 KB. Zadanie backendowe czytało z powrotem 6 lub 7 plików, jeden po drugim, i potrzebowało od 12 do 22 tur więcej. Każda tura czyta ponownie kontekst z cache: 1.35 miliona tokenów z cache zamiast 1.0 miliona.
- Dwa małe pliki reguł, po około 3 KB każdy, były czytane we wszystkich czterech uruchomieniach z podziałem, backendowych i frontendowych. W praktyce każde zadanie ich potrzebuje; w rdzeniu kosztowałyby mniej.
- Przy krótkich pytaniach podział był tańszy w obu projektach, bo tur jest mało, a każde wywołanie niesie mniejszy rdzeń.

**Dwa wyzwalacze chybiły, potem naprawione.** W tym repozytorium dwa pliki tematów nie zostały przeczytane w żadnym z dwóch uruchomień zadania, do którego należały: jedno zadanie zmieniało istniejący hook, nie dodając nowego, drugie zmieniało wiersz, który rysuje także drugi wygląd panelu. Żadne nie spowodowało więcej złamanych reguł niż wersja z jednym plikiem. Poszerzyliśmy oba wyzwalacze, by nazywały te przypadki, a ponowne uruchomienie obu zadań przeczytało oba pliki ($4.10).

**Błędy w pomiarze:**
- **Oceniający przycinał długie diffy.** Diffy jednego zadania miały około 140 KB, ponieważ słowa języka siedzą w jednym długim wierszu, a nasz oceniający przycinał wejście do 60 KB. Początkowo każde uruchomienie tego zadania oceniono na 5 złamanych reguł, bo diff „nie pokazywał” pracy. Runner łączy teraz długi zmieniony wiersz z jego starą wersją po kluczu i pokazuje tylko zmienione wpisy (około 31 KB, nic nie przycięte). To zadanie oceniono ponownie.
- **Kontrola maszynowa była zbyt ścisła.** Oczekiwała zmienionego pliku języka. Jedno uruchomienie użyło istniejącego słowa, co oceniający w ciemno słusznie przyjął.
- **Wynik próbnego uruchomienia leżał w prawdziwym folderze wyników,** więc prawdziwa runda pominęłaby to pytanie. Próbne uruchomienia piszą teraz do własnego folderu.
- **Wpadka procesu, nie luka w wiedzy:** w ponownym uruchomieniu jedno uruchomienie nie wykonało sprawdzenia typów po ostatniej edycji i zostawiło błąd typów we własnym nowym teście. Reguła, którą złamało, jest w rdzeniu, w obu układach.

**Koszt:** około $65 po cenach API: prawdziwe zadania i ich ocenianie $26.0 tutaj i $19.6 w drugim projekcie, krótkie pytania $13.7, ponowne uruchomienie wyzwalaczy $4.10, a przygotowanie około $1.6.

**Co to znaczy dla narzędzia:** podział jest bezpieczny dla jakości, ale jego oszczędność trzeba oszacować przed podziałem. Szacunek waży to, co opuszcza rdzeń, wobec tego, co zadania projektu by czytały z powrotem. Część, której potrzebuje większość zadań, zostaje w rdzeniu, a małe części czytane razem trafiają do jednego pliku.

### Przykład 5: tydzień prawdziwej pracy po podziale (listopad 2026)

Projekcja w części [Szacowanie oszczędności](#szacowanie-oszczędności) musiała zakładać, ile plików tematów czyta kontekst i ile tur to dodaje. Tydzień po podziale z [Przykładu 1](#przykład-1-pierwszy-podział-to-repozytorium-listopad-2026) odtworzyliśmy prawdziwą pracę z tego tygodnia w tym repozytorium z jego lokalnych transkryptów, bez wywołania modelu. Każda iteracja modelu liczy się tak, jak przebiegła, z rdzeniem i przeczytanymi dotąd plikami tematów w swoim kontekście. Naprzeciw niej stoi rdzeń w jednym pliku, niosący każdy plik tematu w każdej iteracji, po cenie, jaką ta iteracja zapłaciła za swój prompt.

| | Tydzień prawdziwej pracy (2026-11-22 do 2026-11-29) |
|---|---|
| Konteksty, które niosą bazę wiedzy | 125: 34 sesje główne między kompaktowaniami, 82 subagentów, 9 agentów workflow |
| Iteracje modelu | 5 339 |
| Ich rzeczywisty koszt po cenach API | $603.74 oraz $22.78 za advisora |
| Iteracje, które zapisały prompt do cache | 6.7% (3.4% w dwóch dniach, które odtworzyła projekcja) |
| Pliki tematów przeczytane przez sesję główną | średnio 2.5, mediana 1; w połowie z nich żaden |
| Pliki tematów przeczytane przez subagenta | najwyżej 1; w 34 z 91 żaden |
| Tury, które tylko czytały pliki tematów | 29, 0.5% iteracji, $3.20 |
| **Oszczędność netto podziału** | **$122.61, 20.3% rzeczywistego kosztu** (32.6% jako górna granica, przy każdym pliku tematu w dzisiejszym rozmiarze) |

- **Trzy do pięciu razy więcej niż projekcja,** która dała 4–6%. Różnicę robią zimne starty: nowi subagenci oraz cache wygasły podczas długiej przerwy zapisywali cały prompt do cache dwa razy częściej niż w dwóch dniach, które odtworzyła projekcja. Zapis kosztuje za te same tokeny 25–40 razy więcej niż odczyt.
- **Odczytów nadal było mało.** Połowa sesji głównych nie przeczytała żadnego pliku tematu, a tury, które tylko jakiś czytały, stanowiły 0.5% pracy. Żadne z ryzyk wskazanych przez projekcję nie wystąpiło przez cały tydzień.
- **Udział zmienia się wraz z pracą.** Po sześciu dniach wynosił 23.8%. Długa główna rozmowa ostatniego dnia, z kontekstem rzędu kilkuset tysięcy tokenów, niosła bazę wiedzy jako małą część swojego promptu, a czternastu agentów tłumaczących przeczytało po jednym pliku tematu.
- **Ograniczenia pomiaru:** pliki tematów rosły w ciągu tygodnia, a ich rozmiar w każdej chwili jest szacowany na prostej między trzema zmierzonymi punktami; tydzień nie był przeciętny (wielu subagentów, testy na żywo, tłumaczenia); i mierzy on koszt, nie jakość, którą zmierzył Przykład 4.

### Bilans optymalizatora

Skill `forge-kb-optimize` (0.2.0) wbudowuje lekcję Przykładu 4. Zanim zaproponuje podział, szacuje bilans dla jednej sesji projektu:
- **Próbka:** najnowsze 30 próśb projektu, z jego lokalnych transkryptów. Model mówi, które z planowanych plików przeczytałoby każde zadanie; zadanie, którego tekst nic nie mówi o jego przedmiocie, jest pomijane. Bez zapisanej pracy model sam pisze 15 typowych zadań.
- **Zysk:** każdy przeniesiony plik oszczędza swoje tokeny w każdym zapytaniu sesji, która go nie czyta.
- **Koszt:** sesja, która go czyta, płaci **4 dodatkowe tury**, z których każda czyta ponownie kontekst sesji; a wiersz mapy każdego nowego pliku jest wczytywany do każdej sesji.
- **Reguły:** plik, który przeczytałaby połowa zadań, zostaje w rdzeniu; małe pliki czytane razem stają się jednym.
- **Werdykt:** podział jest proponowany od oszczędności netto równej 10% tego, ile rdzeń kosztuje sesję.

**Kalibracja, darmowa, na uruchomieniach z Przykładu 4.** Każde uruchomienie liczyło się jako jedno zadanie próbki, z plikami, które naprawdę przeczytało:

| Dodatkowe tury na odczyt | To repozytorium | Drugi projekt |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: podzielić** | **−4.7%: zostawić** |
| 6 | +52% | −26% |

- 4 to najmniejsza liczba całkowita, która daje obu projektom ich zmierzony znak. Same uruchomienia zajęły 1.8 i 2.9 dodatkowej tury na odczyt.
- Po zastosowaniu reguł drugi projekt zostawił swoje dwa zawsze czytane pliki reguł w rdzeniu i nie zaproponował podziału. Trzy zadania programistyczne tego repozytorium zmieniały wszystkie panel, więc trzy pliki tematów były czytane w każdym uruchomieniu, a reguły zostawiłyby je w rdzeniu.
- **Próbka prawdziwej pracy ma znaczenie.** W zapisanych sesjach tego repozytorium (24 z nich) żaden plik tematu nie był czytany w więcej niż 21% sesji. Trzy zadania, które wszystkie dotykają tego samego obszaru, to kiepska próbka.

**Walidacja** (uruchomienia headless, $3.23):

| Przypadek | Wynik |
|---|---|
| Dawny jednoplikowy rdzeń tego repozytorium (91 KB) | „podzielić”, +49.6%: rdzeń 89.5 → 10.3 KB, 8 nowych plików; zapis przeniósł 509 z 509 wierszy słowo w słowo |
| Oryginalny rdzeń drugiego projektu (50.8 KB) | „zostawić jak jest”, +6.2%: reguły, których potrzebuje każde zadanie, zostały w rdzeniu; rada to podniesienie limitu rozmiaru |
| Mała, uporządkowana baza wiedzy (2.9 KB) | nie ma czego dzielić; pełny przebieg nie znalazł nic do poprawy |
| Podzielona baza wiedzy tego repozytorium | porządki naprawiły 4 przestarzałe odwołania z przeglądu 2 zmianami; dziennik odtworzył się dokładnie |

Naprawiono cztery drobne usterki, które pokazały uruchomienia: skrypt uruchomiony przez niewłaściwe narzędzie powłoki, subagenta, który próbował polecenia powłoki zamiast czytać, niejasny komunikat dla pustej listy zmian oraz listę, która pokazywała pierwsze 80 znaków długiego wiersza, więc zmiana w jego środku nie była widoczna.

**Pliki tematów ponad ich limitem rozmiaru (0.2.1).** W drugim projekcie rdzeń był po podziale w porządku, ale jego pliki tematów urosły do 1.7 MB, 14 z nich ponad ich limit rozmiaru 25 KB, i żaden przycisk ich nie dotykał. Optymalizator dzieli teraz także je, na jednym poziomie i według sekcji, tak jak wcześniej zrobiła to ręcznie jedna sesja na prośbę użytkownika. Co pokazały projekt oraz jego walidacja i test na żywo na kopii sprzed tego ręcznego podziału:
- **Miejsce w rdzeniu ma znaczenie.** Na kopii pierwszy plan zachował każde przeniesienie z ręcznego podziału i poszedł dużo dalej: 62 nowe pliki, których zdania w mapie wypchnęłyby rdzeń ponad jego limit rozmiaru. Zapisano cztery jego pozycje. Od tamtej pory model wie, ile miejsca ma rdzeń, i następny plan zaproponował 7 nowych plików: rdzeń urósł z 19.1 do 19.6 KB, w granicach limitu 20 KB. Z 13 plików ponad limitem podzielił 5, a 8 zostawił w całości, każdy z powodem (jedna sekcja bez podsekcji albo plik nieczytany przez żadną zarejestrowaną sesję).
- **Podział pliku tematu daje mało tokenów.** Za plik tematu płaci się tylko wtedy, gdy zadanie go czyta. Każdy z 5 podziałów oszacowano jako niewielką stratę, od 8k do 128k tokenów na sesję ($0.00–0.03), i zaproponowano go wyłącznie ze względu na limit rozmiaru. Limit rozmiaru ma jednak swój powód: narzędzie Read w Claude Code zwraca naraz około 25k tokenów, więc większy plik nigdy nie jest czytany w całości.
- **Przegląd kręcił się w kółko.** W projekcie, po ręcznym podziale, naliczył 67 powtórzeń: 42 były nagłówkami, które podział celowo zostawia na miejscu, 4 były wierszami nagłówkowymi nowych plików, 1 był wskaźnikiem przeniesionej sekcji, 19 było wpisami o tej samej formie, które porządki już dwa razy zostawiły bez zmian, a 1 był prawdziwym powtórzeniem zostawionym celowo. Przegląd pomija teraz nagłówki i wiersze nagłówkowe, a ustalenie, które porządki zostawiają, jest odnotowywane i pomijane w ocenie, dopóki jego tekst się nie zmieni. Na kopii, po poprawkach, ocena uspokoiła się po jednych porządkach.
- **Jedna runda, nie dwie.** Pierwszy plan na żywo zostawił po podziale 5 plików ponad limitem, więc następny przegląd poprosił o kolejny plan. Podział, który zostawia plik ponad limitem, musi teraz albo dzielić dalej, albo powiedzieć, dlaczego ten plik zostaje w całości, a podział, który użytkownik pomija, jest odnotowywany jako zostawiony w całości.
- **Koszt:** walidacja na kopii, $11.21 w uruchomieniach headless; test na żywo, około $5.

### Ograniczenia tego eksperymentu

- **Jeden model.** Egzamin zadawał krótkie pytania; test zachowania (Przykład 4) dawał prawdziwe zadania programistyczne, ale tylko 2 lub 3 zadania na projekt, każde uruchomione dwa razy na układ.
- **Egzamin przeprowadzono tylko na pierwszym repozytorium.** Drugi projekt sprawdzono maszynowo i niezależnym przebiegiem modelu, a wziął udział w teście zachowania.
- **Faza 2 została przeprowadzona** ostrożnie, na podzielonej bazie wiedzy pierwszego repozytorium i na jednym pliku tematu drugiego projektu.
- **Szacunek oszczędności to projekcja minionej pracy,** nie pomiar pracy wykonanej z nowym układem.
- **Oceniający sam jest modelem.**
- **Bilans optymalizatora skalibrowano na dwóch projektach** i garstce uruchomień. Po podziale sekcja „Topic file reads” przeglądu mierzy prawdziwe odczyty.
- **Dalej:** prawdziwe sesje robocze z nowym układem, mierzone z lokalnych transkryptów.

### Dokąd idą dane

- **Wszystko działa na twoim komputerze,** przez twój własny Claude Code. Wywołania modelu to te, które Claude Code wykonuje dla ciebie; mod nie wysyła niczego nigdzie indziej.
- **Szacunek oszczędności** tylko czyta lokalne transkrypty Claude Code projektu i nie wywołuje modelu.
- **Kopie zapasowe, inwentarze, raporty, szacunki i wyniki egzaminu** zostają w projekcie (`AI/.kb/`).
- **Procedura niczego nie zatwierdza ani nie wypycha.**
- **To samo dotyczy skilli moda** (zobacz [PRIVACY.md](../PRIVACY.md)).

## Dieta tokenowa

### Problem

Każde zapytanie niesie narzędzia sesji, nie tylko rozmowę: opisy narzędzi wbudowanych, wiersz dla każdego narzędzia, które można wczytać na żądanie (większość narzędzi serwerów MCP), instrukcje serwerów MCP, listę skilli, własnych agentów. Cache promptów czyni to po pierwszym zapytaniu tanim, nie darmowym: jest czytane z cache przy każdym zapytaniu, zapisywane ponownie, ilekroć startuje sesja lub agent albo cache wygasa, a każdy subagent niesie własną kopię. W danym projekcie wiele z tego nigdy nie jest używane.

### Co zmierzyliśmy najpierw

Lokalne transkrypty Claude Code zapisują, obok rozmowy, kształt każdego zapytania: jego bloki systemowe, pełną listę narzędzi i dołączane listy. Można więc zmierzyć za darmo, co projekt niesie, a co używa, bez zapytania do API.

W mierzonym repozytorium (30 sesji interaktywnych w ciągu dziesięciu dni, około 12 900 zapytań) najnowsze zapytanie niosło:

| Co niesie każde zapytanie | Rozmiar | Nigdy nieużywane w tych sesjach |
|---|---|---|
| Schematy narzędzi (21) | ~24.2k tokenów | 4 narzędzia wbudowane, ~3.6k tokenów |
| Lista narzędzi wczytywanych na żądanie (366 nazw) | ~3.9k tokenów | 15 całych serwerów MCP, około 110 narzędzi, ~1.2k tokenów |
| Instrukcje serwerów MCP (5) | ~2.2k tokenów | wszystkie |
| Lista skilli (47) | ~6.1k tokenów | 42 z nich |
| Lista własnych agentów (7) | ~1.1k tokenów | większość z nich |

Około 4.8k tokenów na zapytanie dałoby się bezpiecznie pominąć (nieużywane narzędzia wbudowane i wiersze nieużywanych serwerów), około 7k z instrukcjami serwerów. Przy około 9 000 zapytań tygodniowo i cenie odczytu z cache używanego modelu to mniej więcej $9–13 tygodniowo, plus zapis do cache na sesję. To dolna granica: subagenci niosą te same narzędzia.

Te same transkrypty pokazują, jak często agent utykał: w 142 sesjach interaktywnych w 24 projektach na tym samym komputerze odtworzenie naszej reguły pętli dało **0.28 okna „chyba utknął” na 10 sesji**. Z czterech trzy były prawdziwe (ten sam timeout MCP cztery lub pięć razy), jedno graniczne. Znalazło też prawie żadnego faktu o środowisku wartego nauczenia się (brakujący program i działająca forma): ani jeden nie został potwierdzony w trzech sesjach. Próbka to praca jednej starannej osoby, głównie na dużym modelu; inni mogą zobaczyć więcej jednego i drugiego.

Przed budową ustaliliśmy więc liczby decyzyjne: znak pętli dostałby dźwięk i powiadomienie tylko powyżej jednego okna utknięcia na 10 sesji, a fakty o środowisku byłyby budowane tylko wtedy, gdyby powstawały w jednej trzeciej projektów z pięcioma lub więcej sesjami. Żadne się nie spełniło: zbudowano tylko licznik znaku pętli, a fakty czekają.

### Co pominięcie narzędzia robi z cache

Sprawdziliśmy to uruchomieniami headless na małym modelu, łącznie około $0.04:

- **Mod może usunąć narzędzie z sesji** (jego hook `tool.list`): następne zapytanie niesie o 3 schematy mniej, a dla serwera MCP wiersze jego narzędzi na liście na żądanie (92 nazwy zamiast 111). Instrukcje serwerów zostają: można je tylko zmierzyć.
- **Trwająca rozmowa zachowuje narzędzia, które już zadeklarowała,** do następnego kompaktowania, a jej cache się utrzymuje. Narzędzia, które tylko wymieniono na liście, znikają z listy w następnej turze, z krótką notką dołączoną do rozmowy, a nie przepisaniem.
- **Wznowiona rozmowa też nie przepisuje swojego cache.**
- **Jeden wiersz listy na żądanie kosztuje 10–11 tokenów** (40–45 znaków).

Narzędzia są więc pomijane tylko po naciśnięciu, a strona mówi, że zmiana obowiązuje od następnej sesji lub kompaktowania.

### Kiedy narzędzie jest proponowane

Narzędzie jest proponowane tylko wtedy, gdy od jego ostatniego użycia co najmniej 10 sesji interaktywnych w ciągu co najmniej 14 dni obeszło się bez niego; narzędzie rzadkie, którego brak jest kosztowny, wymaga trzykrotności tego. Powierzchnia robocza, własne narzędzia osoby i sieć nigdy nie są proponowane.

**Lekcja z budowy:** pomiar trzyma najnowsze 30 sesji, a ruchliwy projekt wypełnia 30 sesji w około tydzień (dziesięć dni w naszym repozytorium, osiem w innym). „14 dni” nigdy więc nie dałoby się spełnić i nic nigdy nie zostałoby zaproponowane. Pełna historia jest zbyt duża, by czytać ją raz po raz (od kilkuset megabajtów do kilku gigabajtów transkryptów na projekt). Poprawka trzyma zamiast tego mały rejestr: każdą przeczytaną sesję, z jej dniem, i dzień ostatniego użycia każdego narzędzia, przez 60 dni. Wypełnia go ten sam odczyt przyrostowy i pozwala, by dowody obejmowały więcej dni niż okno. Na świeżej instalacji pierwsza propozycja przychodzi, gdy zbiorą się dwa tygodnie historii.

**Co widzieliśmy na żywo:**

- Pomiar przeczytał 362 MB transkryptów w około dwie sekundy; następny odczyt, bez niczego nowego, był natychmiastowy.
- Pominięte narzędzie zniknęło z listy narzędzi nowej sesji: log silnika mówił `6 removed`, a liczba narzędzi MCP w rozbiciu kontekstu spadła o pięć narzędzi pominiętego serwera.
- Przełącznik działa od razu: przy pominiętych narzędziach start lub przeładowanie moda ponownie pyta silnik o narzędzia sesji; liczba przeskakiwała tam i z powrotem między dwiema wartościami, gdy przełącznik był przestawiany.
- Dwa zachowania silnika ukształtowały kod: silnik pyta o listę narzędzi najwyżej raz na turę, więc narzędzie przywrócone zaraz po pominięciu wraca dopiero w następnej turze; a własny odczyt listy narzędzi przez moda pomija własny hook moda, więc pomiar pomija to, co zostało pominięte, z własnego zapisu.

### Dowody dla reguł bazy wiedzy

Nauka bazy wiedzy może teraz nadać regule o poleceniu lub środowisku detektor: wzorce na poleceniach powłoki i ich wyniku, mówiące, kiedy reguła ma znaczenie, kiedy się sprawdziła, a kiedy nie. Skrypt nauki przyjmuje detektor tylko tam, gdzie sprawdził się w co najmniej dwóch sesjach projektu, a przegląd liczy każdy w najnowszych 30 sesjach interaktywnych (zobacz [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pl.md#dowody-dla-reguł)).

Płatna walidacja na małym projekcie z pułapką ($0.76 łącznie, listopad 2026): dwie sesje na małym modelu uruchomiły testy poleceniem, które tam zawodzi, i znalazły formę, która działa; nauka, na dużym modelu, zapisała wpis z jego dowodami i detektorem, a skrypt przyjął go na czterech sesjach. Pierwsze sformułowanie skilla robiło ze wzorca „podważona” detektora dokładnie ten błąd, który nauczył reguły, a który ją potwierdza; sformułowanie poprawiono, a ponowne uruchomienie dało poprawny detektor. Gdy sesje nie trafiły na pułapkę, nauka nic nie zapisała, jak mówi jej miara.

### Czego nie robi

Nie wywołuje modelu, niczego nie zmienia bez naciśnięcia, nigdy nie dotyka narzędzi trwającej rozmowy, nie zapisuje dla nich pliku i nigdy nie zatrzymuje agenta. Co czyta i co zachowuje, opisuje [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Kompaktowanie przy progu

### Problem

Każde zapytanie czyta całą rozmowę z cache promptów. Za token to tanie, ale płaci się to ponownie przy każdym zapytaniu, więc długa rozmowa kosztuje więcej z każdą turą. Kompaktowanie zastępuje rozmowę podsumowaniem i każde zapytanie po nim niesie mniej. Claude Code kompaktuje sam tylko blisko limitu okna (w naszych transkryptach przy 93–97%) albo po mniej więcej godzinie bezczynności. W oknie 1M rozmowa może nieść kilkaset tysięcy tokenów na długo przedtem.

Kompaktowanie też ma swoją cenę: wywołanie podsumowania, nową podstawę zapisaną do cache, czekanie (83 sekundy w medianie) i szczegóły, które przepadają, więc Claude może ponownie czytać pliki. Pytanie brzmiało, czy wcześniejsze kompaktowanie się opłaca, i od jakiego punktu.

### Co zmierzyliśmy najpierw

Lokalne transkrypty Claude Code zapisują użycie każdego zapytania i każde kompaktowanie z tokenami przed nim i po nim. Regułę można więc było odtworzyć za darmo, zanim cokolwiek zbudowano:

- **Odtworzenie:** każda główna rozmowa, zapytanie po zapytaniu, z regułą sprawdzaną na końcu każdej tury. Własne kompaktowania Claude Code zostają tam, gdzie były, jako prawdziwe resety.
- **Cena wstawionego kompaktowania:** odczyt kontekstu po cenie odczytu z cache, podsumowanie wielkości mediany prawdziwych kompaktowań (25k tokenów) po cenie wyjścia i zapis nowej podstawy do cache.
- **Podstawa**, czyli to, co zapytanie niesie zaraz po kompaktowaniu (głównie narzędzia i instrukcje): mediana podstaw widzianych po prawdziwych kompaktowaniach, co najmniej najmniejsze zapytanie sesji plus podsumowanie. To ostrożny wybór; liczenie tylko tego drugiego zmieniło wynik o mniej niż jeden punkt procentowy.
- **Oszczędność:** każde późniejsze zapytanie nie płaci za tokeny, które kompaktowanie usunęło, po cenie, jaką faktycznie za nie płaciło (odczyt z cache, zapis do cache lub wejście), a wywołania advisora tak samo, do wysokości ich własnego wejścia.

**Mierzone repozytorium** (60 dni: 29 głównych rozmów, 6 362 zapytań, $961 w cenach API z advisorem; 26 prawdziwych kompaktowań):

| Próg | Nowe kompaktowania | Ich cena | Oszczędność (zapytania + advisor) | **Netto** | Udział w koszcie | Dodane czekanie |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Wszystkie projekty na tym samym komputerze** (131 głównych rozmów, w tym 80 w oknie 1M, 78 778 zapytań, $11 811 w cenach API; 252 prawdziwe kompaktowania, w tym 231 własnych kompaktowań Claude Code), z zabezpieczeniem 200k tokenów:

| Próg | Nowe kompaktowania | **Netto** | Udział w koszcie | Dodane czekanie |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Liczbę decyzyjną ustaliliśmy przed odtworzeniem: funkcja zostanie zbudowana tylko wtedy, gdy próg między 30% a 60% oszczędzi ponad 10% kosztu głównych rozmów. Spełniły to wszystkie. Poniżej 40% oszczędność prawie nie rośnie, a kompaktowania i czekanie tak; domyślnym progiem zostaje 50%.

**Czego odtworzenie nie widzi:** plików czytanych ponownie po kompaktowaniu, utraconych szczegółów i jakości odpowiedzi. Ani czekania na subagentów przy pracy, które tylko zmniejsza liczbę kompaktowań. Liczby są więc górną granicą dla pieniędzy i nic nie mówią o jakości. Dlatego panel najpierw wyszedł z podpowiedzią jako domyślną (0.2.0); od 0.2.1 domyślnie kompaktuje sam, a jeden przełącznik przywraca podpowiedź.

### Reguła

- **Próg:** udział okna kontekstu, domyślnie 50%, od 20% do 90% co 5, albo wyłączony.
- **Zabezpieczenie:** kontekst musi też urosnąć o 200k tokenów ponad ostatnią podstawę. Podstawa w odtworzeniu wynosiła 67–139k tokenów, 7–14% okna 1M, ale 35–70% okna 200k, więc bez zabezpieczenia niski próg kompaktowałby okno 200k po każdej turze. Z nim okno 200k prawie nigdy nie spełnia warunku, a tam wystarcza własne kompaktowanie Claude Code. W oknie 1M zabezpieczenie powyżej 30% rzadko ma znaczenie.
- **Nigdy powyżej 90%:** tam pierwsze jest własne kompaktowanie Claude Code.
- **Tylko na końcu tury, po pomiarze:** nie wtedy, gdy pracuje subagent lub przebieg workflow (jego wynik trafiłby do rozmowy już podsumowanej), nie wtedy, gdy kompaktowanie czeka lub trwa, i nie w ciągu 10 minut od ostatniego.
- **Domyślnie samo (od 0.2.1):** mod sam uruchamia `/compact`, bez dźwięku i toastu. Z wyłączonym automatycznym przełącznikiem podpowiedź: `▾` w nagłówku pulsuje, strona kontekstu mówi, ile kompaktowanie teraz oszczędza na zapytaniu (tokeny ponad podstawą po cenie odczytu z cache), a dźwięk i toast przychodzą raz na cykl.
- **Dwa profile:** opcje globalne albo własne ustawienia sesji, które od 0.2.1 obowiązują domyślnie. Sesja zachowuje przy starcie kopię obu, więc zmiana zrobiona w innej sesji dociera tylko do nowych sesji, a `/resume` kontynuuje z tym, co sesja miała.

### Co pokazał test na żywo

Test na żywo w oknie 1M kosztował łącznie około $4.70, głównie za zapełnienie kontekstu:

- **Świeża sesja** wystartowała przy 77.8k tokenów (8%), więc jej podstawa wynosiła 77.8k i żadna podpowiedź nie mogła przyjść poniżej około 28% (podstawa + 200k), niezależnie od progu.
- **Zapełnienie kontekstu** przez przeczytanie trzech dużych plików źródłowych doprowadziło go do 452k tokenów za $3.42. Szacowaliśmy około 220k tokenów i $2–2.50: czytnik plików numeruje każdy wiersz, a tekst plików językowych jest gęsty w tokeny, więc wyszło 374k.
- **Podpowiedź** przyszła na końcu następnej tury, przy 45% z progiem 40%: toast, że kompaktowanie oszczędza około $0.07 na zapytaniu (374k tokenów ponad podstawą po $0.20 za milion), dźwięk, pulsujące `▾` i żółty wiersz na stronie. Tura po niej nie powtórzyła ani toastu, ani dźwięku.
- **Kompaktowanie samo** ruszyło na końcu następnej tury, gdy przełącznik był włączony: z 452 567 tokenów do 17 005 w 48 sekund, za około $0.41. Następne zapytanie zmierzyło nową podstawę, 78.1k.

Cztery rzeczy, których nas nauczył, każda poprawiona przed wydaniem:

- **Mod decyduje tylko na końcu tury**, gdy przychodzi świeży pomiar, a Claude jest bezczynny. Włączenie trybu automatycznego nic nie dawało, dopóki nie skończyła się następna odpowiedź, co wyglądało na usterkę. Wiersz `Następne` na stronie mówi teraz, co nastąpi, gdy kontekst przekroczy punkt (`na końcu tury: kompaktowanie`, `na końcu tury: podpowiedź` lub `osiągnięto`, gdy podpowiedź przyszła), a nie tylko, gdzie ten punkt leży.
- **Między kompaktowaniem a następnym zapytaniem** nie ma jeszcze podstawy. Strona mówiła `jeszcze żadnego`, co czytało się jak błąd; teraz mówi `mierzona przy następnym żądaniu`.
- **`~` kontekstu** (szacunek, dopóki zapytanie go nie zmierzy) zgubiło się, gdy wiersz kontekstu przeniósł się na stronę, więc strona pokazywała szacunek jako pomiar; wróciło.
- **Dźwięk podpowiedzi** szedł za opcją globalną zamiast za obowiązującym profilem, więc własny profil sesji nie mógł go wyciszyć; teraz idzie za profilem, tak jak toast.

### Czego nie robi

Nie czyta żadnego pliku i nie wykonuje wywołań sieciowych. Bez automatycznego przełącznika niczego nie uruchamia: kompaktowanie potwierdzasz ty. Z nim uruchamia `/compact`, jakby wpisane, tylko na końcu tury i nigdy, gdy pracuje agent.

## Wskazówki delegowania: model i effort dla podzadań

> **Badania, zakończone.** Nic nie jest zbudowane. Przeprowadzono trzy kroki poniższego planu: test nośnika ([Co pokazał test nośnika](#co-pokazał-test-nośnika)), drabinę modelu i effort ([Co pokazała drabina](#co-pokazała-drabina)) oraz test A/B na realistycznych zadaniach ([Co pokazał test A/B](#co-pokazał-test-ab)). Test A/B nie znalazł oszczędności, więc ostatni krok nie zostanie przeprowadzony.

### Pomysł

Gdy prośbę da się podzielić, model mógłby przekazać jej części subagentom i dać każdej części model i poziom effort, które do niej pasują. Przeszukanie plików lub bazy danych nie potrzebuje najzdolniejszego modelu przy jego najwyższym effort.

Wskazówka docierałaby do modelu jedną z trzech dróg (zobacz niżej):
- z prośbą, jako krótka notka, którą dodaje mod;
- w instrukcjach projektu;
- albo mod stosuje ją sam, według rodzaju agenta.

To szczupłe przeciwieństwo trybu „wszystko równolegle”:
- obowiązuje tylko wtedy, gdy podział ma sens;
- używa niewielu agentów;
- każdy agent dostaje najtańsze ustawienie, które wciąż dobrze wykonuje jego część.

### Dokąd idą pieniądze

Liczby pochodzą z lokalnych logów Claude Code tego repozytorium, po cenach API, przed jakąkolwiek zmianą:
- **Około 80% kosztu to główna rozmowa,** a około 20% subagenci.
- **Ponad połowa całego kosztu to ponowne czytanie kontekstu z cache promptów.** Zapis do cache to około jednej czwartej. Całe wyjście, z rozumowaniem włącznie, to około jednej piątej.
- **Rozumowanie subagentów to około 4% kosztu.**
- **Model nigdy sam nie wybrał modelu ani effort dla subagenta.** Każdy subagent odziedziczył główny model i effort sesji.

Co to znaczy dla możliwych zysków:
- **Obniżenie effort subagentów ma samo w sobie niski pułap.** Ma wyższy tylko wtedy, gdy tnie też tury i czytanie, a tego jeszcze nie wiemy.
- **Tańszy model dla subagentów wyszukiwania i badań ma wyższy pułap.** Tokeny małego modelu kosztują ułamek tokenów dużego.
- **Delegowanie, które utrzymuje mały kontekst główny, celuje w największy blok,** ale to hipoteza, nie ustalenie. Delegowanie też coś kosztuje: każdy subagent startuje na zimno, z promptem systemowym i instrukcjami projektu.

### Trzy sposoby przeniesienia wskazówki

1. **Wiersz w pliku instrukcji projektu.**
   - Instrukcje narzędzi Claude Code pozwalają modelowi ustawić effort subagenta tylko wtedy, gdy poprosi o to użytkownik, instrukcje projektu lub skill, więc to akceptowane źródło.
   - Widzą je też inne narzędzia, które czytają `AGENTS.md`.
2. **Krótka notka, którą mod dołącza do promptu wpisanego przez osobę.** Nigdy nie jest dołączana do własnych wiadomości silnika i zostaje w rozmowie, więc jej własny koszt też jest mierzony.
3. **Routing przez samego moda, według rodzaju agenta, bez promptu:** na przykład agenci wyszukiwania na mniejszym modelu. Nie zależy od osądu modelu.

Workflow jest uruchamiany tylko wtedy, gdy użytkownik poprosi o niego własnymi słowami. Wskazówka może co najwyżej sprawić, że model go zaproponuje.

### Co będziemy mierzyć

**Hipotezy:**
- Zadania wyszukiwania na mniejszym modelu lub przy niższym effort są odpowiadane równie poprawnie, przy znacznie niższym koszcie całkowitym.
- Trzy nośniki różnią się tym, jak często model ustawia model lub effort tam, gdzie powinien, i zostawia je tam, gdzie nie powinien.
- Ze wskazówką model deleguje zadania sprzyjające podziałowi, a innych nie, bez podnoszenia kosztu całkowitego.
- Delegowanie sprawia, że kontekst główny rośnie wolniej.
- Jakość nie spada.

**Kroki:**
1. **Test nośnika** (zrobiony, zobacz niżej): czy model ustawia model lub effort, z każdym nośnikiem? Ten krok nie wymaga oceniania.
   - Porównuje też wskazówkę przy każdym prompcie ze wskazówką raz na sesję.
   - Sprawdza, czy pozwolenie udzielone z góry w panelu wystarcza do uruchomienia workflow.
2. **Wpływ kompaktowania** (odrzucony po kroku 1): czy model wciąż stosuje wskazówkę po skompaktowaniu rozmowy? Jeśli nie, mod mógłby powtarzać wskazówkę po kompaktowaniu.
3. **Drabina modelu i effort** (zrobiona, zobacz niżej):
   - kilka modeli i poziomów effort wobec punktu odniesienia na zadaniach wyszukiwania;
   - effort głównej rozmowy przy prostych zadaniach.
4. **Test A/B na realistycznych zadaniach** (zrobiony, zobacz niżej): sprzyjających podziałowi i nie, ze wskazówką i bez niej.
5. **Prawdziwa praca** z włączoną opcją (odrzucona po kroku 4: nie ma opcji).

**Reguły dla każdego kroku:**
- Liczy się koszt całkowity zadania (tury i czytanie włącznie), nie same tokeny rozumowania.
- Poprawność jest oceniana w ciemno, a każdy przypadek idzie dwa razy.
- Każdy krok ma regułę zatrzymania, a jego budżet jest zatwierdzany przed uruchomieniem.
- Testy działają w kopii w piaskownicy, bez remote i bez serwerów MCP.

Nic nie trafia do wydania, jeśli pomiary nie pokażą zysku bez utraty jakości. Jeśli trafi, to jako opcja, domyślnie wyłączona. Widok kosztu według modelu nie jest jego częścią.

### Co pokazał test nośnika

**Jak przebiegał.**
- W kopii tego repozytorium bez remote i bez serwerów MCP, przez wiersz poleceń Claude Code (`claude -p`), na największym modelu przy jego ustawieniu effort high, z narzędziami tylko do odczytu.
- Wskazówką był jeden krótki akapit: niezależne wyszukiwania w kilku plikach rozdziel między subagentów; zwykłe wyszukiwanie i czytanie na małym modelu przy niskim effort; ocenianie lub zmianę kodu na średnim modelu przy średnim effort; duży model do trudnego rozumowania; zadanie, którego nie da się podzielić, wykonaj sam.
- Cztery układy:
  - bez wskazówki;
  - wskazówka jako wiersz w pliku instrukcji projektu;
  - wskazówka dołączona do każdego promptu wpisanego przez osobę;
  - wskazówka dołączona raz na sesję.
- Dwa rodzaje zadań:
  - małe, w sesjach po sześć promptów: trzy wyszukiwania w plikach, trzy pytania o jeden plik;
  - trzy duże zadania, które dobrze dzielą się według plików, każde w osobnej sesji, ze wskazówką i bez niej, dwa razy. Były to wypisanie każdej eksportowanej funkcji w folderze źródeł, zmapowanie, co obejmuje każdy plik testowy, i sprawdzenie 21 plików tłumaczeń pod kątem brakujących kluczy.
- Pozwolenie udzielone z góry na uruchomienie workflow wypróbowano na zadaniu tłumaczeń.
- **34 wywołania, $12.73 po cenach API.**

| Układ | Wywołania | Wywołania, które delegowały | Subagenci | Model i effort ustawione | Koszt |
|---|---|---|---|---|---|
| małe zadania, wszystkie cztery układy | 20 | 0 | 0 | – | $4.00 |
| duże zadania, bez wskazówki | 6 | 0 | 0 | – | $3.39 |
| duże zadania, wskazówka przy każdym prompcie | 6 | 2 | 9 | 9 z 9 | $3.15 |
| zadanie tłumaczeń, workflow dozwolony z góry | 2 | 2 | 2 | 2 z 2 | $2.20 |

**Co znaleźliśmy.**
- **Gdy model delegował, zawsze stosował się do wskazówki.** Wszyscy 11 subagentów zostało uruchomionych z małym modelem i niskim effort, jak mówiła wskazówka. We wcześniejszych logach ani jedno z 346 wywołań subagentów nie ustawiło modelu ani effort.
- **Rzadko delegował.**
  - Przy małych zadaniach nigdy. To rozsądna decyzja: odpowiedziało na nie kilka wyszukiwań.
  - Przy dużych zadaniach delegował 2 razy na 6, i nie przy tym samym zadaniu: pierwsze uruchomienie podzieliło listę funkcji, drugie sprawdzanie tłumaczeń.
- **Delegowanie kosztowało tu więcej, nie mniej.** Dwa delegowane wywołania były o 4% i 22% droższe niż to samo zadanie bez wskazówki (średnia z dwóch uruchomień) i wolniejsze.
  - Jeden wbudowany agent wyszukiwania już działa na małym modelu, więc jego ustawienie nic nie zmieniło.
  - Każdy subagent startuje na zimno, a to kosztowało więcej, niż zaoszczędził mniejszy kontekst główny.
- **Wpływ wskazówki na koszt mieścił się w szumie.**
  - Pierwsze uruchomienie dużych zadań było o 27% tańsze ze wskazówką, a powtórka o 17% droższa; razem o 7% tańsze.
  - Ten sam układ różnił się o 25–40% między dwoma uruchomieniami.
- **Workflow dozwolony z góry nigdy nie został uruchomiony.** Model uruchomił zamiast tego jednego subagenta. Domyślnie zostaje więc propozycja: model może zasugerować workflow, a osoba go uruchamia.
- **Odpowiedzi zgadzały się** w każdej parze. Poprawności w tym kroku nie oceniano.

**Co to znaczy.**
- Wskazówka rzeczywiście przenosi model i effort do subagentów, czego wcześniej nic nie robiło.
- Przy zadaniach mieszczących się w jednym prompcie nie obniżyła kosztu. Mniejszy kontekst główny może się opłacić tylko w długiej sesji.
- To pytanie dla testu A/B na realistycznych zadaniach (krok 4). Krok kompaktowania (krok 2) odrzucono: przy tak rzadkim delegowaniu zanikającej wskazówki nie dałoby się zmierzyć.

**Błędy.**
- **Liczenie kosztu.** Nasz runner testów najpierw liczył koszt każdego wznowionego wywołania tak, jak zgłoszono. Ta liczba to bieżąca suma sesji, więc budżet wyglądał na wydany przy $4, a runner zatrzymał się wcześniej. Jeden układ wykonał tylko dwa ze swoich sześciu małych promptów. Naprawiono: każde wywołanie liczy teraz różnicę.
- **Wczesny wniosek.** Wzięliśmy 27% z pierwszego uruchomienia za trend; powtórka pokazała, że to szum.

### Co pokazała drabina

**Jak przebiegała.**
- W tej samej kopii w piaskownicy każde pytanie w świeżej sesji headless z narzędziami tylko do odczytu, na danym modelu i effort (`--model`, `--effort`). Modele: Claude Haiku 5.5 (mały), Sonnet 5.5 (średni) i Opus 5.5 (duży).
- 20 pytań wyszukiwawczych o to repozytorium (gdzie jest funkcja, jaka jest wartość, co zawiera lista), każde z kluczem odpowiedzi sprawdzonym wobec kodu.
- 10 prostych zadań głównej rozmowy (wartość funkcji dla danego wejścia, streszczenie pliku, małe wyrażenie regularne lub funkcja).
- Każde pytanie dwa razy w każdym ustawieniu; odpowiedzi oceniane w ciemno, wszystkie odpowiedzi na dane pytanie pomieszane razem.
- **360 uruchomień i 32 oceny, około $12.40.**

| Pytania wyszukiwawcze | Wynik | Koszt na uruchomienie | Czas |
|---|---|---|---|
| Mały model, niski effort | 0.90 | $0.002 | 6 s |
| **Mały model, średni effort** | **0.95** | **$0.002** | 6 s |
| Średni model, niski effort | 0.95 | $0.024 | 6 s |
| Średni model, średni effort | 0.95 | $0.015 | 6 s |
| Duży model, niski effort | 1.00 | $0.051 | 8 s |
| Duży model, średni effort | 1.00 | $0.043 | 10 s |
| Duży model, bardzo wysoki effort (punkt odniesienia) | 1.00 | $0.053 | 12 s |

Przy prostych zadaniach głównej rozmowy duży model uzyskał 1.00 przy low, medium i high, a 0.95 przy extra-high, gdzie popełnił jeden prawdziwy błąd. Medium było najtańsze, o 27% poniżej extra-high.

**Co znaleźliśmy.**
- **Nasza poprzeczka to najtańsze ustawienie w granicach 0.05 od punktu odniesienia.** Dla wyszukiwania to mały model przy średnim effort: o 97% taniej i dwa razy szybciej.
- **Gdy mały model się mylił, mylił się z pewnością siebie.** Zapytany pośrednio (gdzie panel uruchamia polecenie jak wpisane), dwa razy odpowiedział, że nigdy tego nie robi. Pomyłki średniego modelu były lukami, nie błędami: brakująca funkcja, zły rachunek. Tam, gdzie pewna siebie pomyłka kosztuje dużo, średni model jest bezpieczniejszym wyborem, wciąż o 55–73% tańszym.
- **Effort nie zmienił nic dla dużego modelu przy wyszukiwaniu.** Low i medium były równie dokładne jak extra-high, z mniejszą liczbą tur i mniejszym czasem. Różnice kosztu między nimi (4–18%) mieszczą się w szumie: ustawienie, które idzie pierwsze, płaci za zapisanie cache promptów.
- **Przy prostych zadaniach głównej rozmowy effort extra-high nie pomógł.**

**Co to znaczy.** Tańszy model dla subagentów wyszukiwania i niższy effort zachowały jakość na tych pytaniach. To argument za następnym krokiem, testem A/B na realistycznych zadaniach. Jeśli i tam się utrzyma, opcja routingu moda wystartowałaby od tych ustawień. Byłaby domyślnie wyłączona, jak wszystko tutaj. Test A/B nie znalazł oszczędności: model prawie nigdy nie delegował ([Co pokazał test A/B](#co-pokazał-test-ab)).

**Błędy.**
- **Dwa klucze odpowiedzi były zbyt ścisłe.** Karały dokładniejsze odpowiedzi: jeden nazywał drugą funkcję, która słusznie bierze udział w decyzji, drugi wymieniał też wartość domyślną trzymaną w kodzie. W pierwszym ocenianiu to postawiło punkt odniesienia na 0.93, poniżej średniego modelu. Sprawdziliśmy oba klucze wobec kodu jeszcze raz, poprawiliśmy je (stare są zachowane) i ponownie oceniliśmy te dwa pytania za około $0.20. Klucz nie powinien wykluczać innej poprawnej odpowiedzi; „błędne, jeśli” ma nazywać tylko prawdziwy błąd.

**Ograniczenia.** Jedno małe repozytorium, krótkie pytania, dwa uruchomienia na ustawienie. Kosztu uruchomienia subagenta nie ma w tych liczbach; zmierzył go test nośnika.

### Co pokazał test A/B

**Jak przebiegał.**
- Każda sesja w świeżej kopii tego repozytorium z jego bazą wiedzy, bez remote i bez serwerów MCP, przez `claude -p`, na dużym modelu przy bardzo wysokim effort: ustawieniu, które ta praca ma uczynić tańszym. Narzędzia: czytanie, zapis, powłoka do testów i subagenci; bez workflow.
- Trzy warianty:
  - **bez wskazówki i bez routingu** (punkt odniesienia);
  - **wskazówka przy każdym prompcie wpisanym przez osobę,** z ustawieniami z drabiny: wyszukiwanie i czytanie na małym modelu przy średnim effort; ocenianie lub czytanie kodu, gdzie pewna siebie pomyłka kosztuje dużo, na średnim modelu przy średnim effort; zadanie, którego nie da się podzielić, w głównej rozmowie;
  - **routing przez moda, bez wskazówki:** jeśli model sam uruchomi subagenta, testowy mod ustawia jego model i effort według jego rodzaju (agenci wyszukiwania: mały model, agenci ogólnego przeznaczenia: średni model, oba przy średnim effort); pozostali agenci dziedziczą.
- 10 zadań, każde jako sesja z dwóch lub trzech promptów, wzorowanych na prawdziwych prośbach w tym repozytorium:
  - 5, które dobrze się dzielą, przeglądy w całym kodzie: gdzie mod uruchamia polecenie lub proces i co się dzieje, gdy zawiedzie; reguły 24 języków; co zapisują narzędzia bazy wiedzy; co obejmują testy; kolory i ruch. Ich odpowiedzi oceniano w ciemno wobec kluczy odpowiedzi.
  - 5, które zmieniają jedną rzecz: przenieść sekcję README, zmienić angielską etykietę, interwał tickera, dodać test, zmienić węgierską etykietę. Po każdej sesji skrypt sprawdził zmianę, sprawdzenie typów i wszystkie testy.
- Każde zadanie dwa razy w każdym wariancie: **60 sesji.** Warianty szły na zmianę, więc cache promptów nie faworyzował żadnego. Wszystkie sześć odpowiedzi na pytanie oceniano razem, pomieszane i oznaczone literami: klucz miało 17 pytań.
- **$44.88 za sesje i około $2.67 za ocenianie, razem około $47.60,** przy sztywnym limicie wydatków $80.

| Wariant | Koszt | Na sesję | Wobec punktu odniesienia | Tańsze zadania | Wynik | Subagenci | Kontekst główny w szczycie |
|---|---|---|---|---|---|---|---|
| Bez wskazówki, bez routingu | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Wskazówka przy każdym prompcie | $15.14 | $0.76 | o 4% drożej | 5 z 10 | 0.97 | 1 | 59k |
| Routing przez moda | $15.20 | $0.76 | o 5% drożej | 4 z 10 | 0.97 | 0 | 59k |

Wynik liczy razem oceny w ciemno i kontrole maszynowe; 1.00 oznacza, że wszystko jest dobrze.

**Co znaleźliśmy.**
- **Model delegował raz na 60 sesji.** Ze wskazówką, przy trzecim prompcie przeglądu kolorów i ruchu, uruchomił jednego subagenta na średnim modelu przy średnim effort, jak mówiła wskazówka, za $0.18. Bez wskazówki nie delegował nigdy, więc routing nie miał czego kierować.
- **Żaden wariant nie był tańszy.** Oba kosztowały o 4–5% więcej niż punkt odniesienia, a każdy był tańszy tylko w 4 lub 5 z 10 zadań. Zadanie po zadaniu różnica sięgała od 23% taniej do 33% drożej, w obie strony w obu wariantach. To rozrzut między dwoma uruchomieniami, który widział test nośnika (25–40%), a nie efekt wariantu.
- **Jakość się utrzymała.** Każda kontrola maszynowa przeszła we wszystkich 60 sesjach. Oceny w ciemno różniły się między wariantami o jedną lub dwie niepełne odpowiedzi, co mieści się we własnej niekonsekwencji oceniającego (zobacz Błędy).
- **Kontekst główny pozostał mały,** 58–59k tokenów w szczycie w każdym wariancie. Nie dało się zobaczyć, czy delegowanie utrzymuje mniejszy kontekst długiej sesji: nie było ani dużego kontekstu, ani delegowania.

**Co to znaczy.**
- Według naszej reguły zatrzymania (co najmniej 10% taniej łącznie i w co najmniej 6 z 10 zadań, wynik najwyżej o 0.05 niższy, bez żadnej niezaliczonej kontroli maszynowej) nie wygrywa ani wskazówka, ani routing. **Nic nie jest zbudowane,** a krok 5, prawdziwa praca z włączoną opcją, nie zostanie przeprowadzony: nie ma opcji do włączenia.
- Przy tym rodzaju pracy duży model wybrał wykonanie pracy we własnym kontekście, a odpowiedzi pokazują, że słusznie. Oszczędność przez delegowanie wymaga delegowania, a krótka wskazówka go nie wywołała.
- Ustalenie drabiny obowiązuje każdego, kto deleguje celowo: subagenci wyszukiwania na małym modelu przy średnim effort odpowiadali prawie równie dobrze za ułamek kosztu.

**Błędy.**
- **Format oceniającego.** Cztery z 17 wywołań oceniających nie dały użytecznej oceny: oceniający odpowiedział zwykłym tekstem zamiast żądanej struktury i oznaczył odpowiedzi „Answer A” zamiast „A”. Nasz runner nie odczytał żadnego z nich, więc pierwszy raport opierał się na 13 pytaniach. Runner przyjmuje teraz oba i ponownie oceniliśmy te cztery; zmarnowane wywołania kosztowały około $1.
- **Konsekwencja oceniającego.** Dwie odpowiedzi na to samo pytanie, jedna z punktu odniesienia i jedna ze wskazówką, popełniły ten sam błąd: twierdziły, że nic nie zapisuje do `.gitignore`, podczas gdy konfiguracja dodaje do niego wiersz. Ostateczne ocenianie oznaczyło jedną jako niepełną, a drugą przepuściło; wcześniejsza próba, którą odrzuciliśmy, oblała jedną z nich. Różnica jednej lub dwóch odpowiedzi między wariantami mieści się w tym szumie.
- **Podział między główną rozmowę a subagentów.** Próbne uruchomienie pokazało, że subagent pracujący na pierwszym planie nie zawsze zapisuje własne wiadomości do logu sesji, więc sam log może zaniżać udział subagentów. Suma była poprawna. Runner zachowuje teraz także koszt według modelu, który Claude Code podaje na końcu.

**Ograniczenia.** Jedno repozytorium, dziesięć zadań, po dwa uruchomienia, jeden model przy jednym effort. Sesje z dwóch lub trzech promptów nie są długie; długa sesja lub większe zadania mogą delegować częściej (w teście nośnika duże zadania delegowały 2 razy na 6). Wskazówka szła z każdym promptem; wskazówki raz na sesję nie próbowano, bo już ta nie przyniosła prawie żadnego delegowania.

