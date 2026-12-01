# Kontekst

> **Nowość w 0.2.0.** Strona kontekstu w panelu: kontekst rozmowy na pierwszy rzut oka, kompaktowanie po naciśnięciu i, gdy kontekst urósł do punktu, w którym kompaktowanie się opłaca, samo kompaktowanie, albo, po wyłączeniu przełącznika, tylko podpowiedź. Czyta to, co Claude Code zgłasza o sesji. Od 0.2.1 jej tryb automatyczny jest domyślnie włączony: uruchamia `/compact`, wywołanie podsumowania, które kosztuje tokeny. Po jego wyłączeniu strona nie uruchamia niczego, co kosztuje tokeny, chyba że potwierdzisz kompaktowanie.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Film: strona kontekstu, 1 minuta 4 sekundy"></a><br>Film trwający 1:04, z angielskim komentarzem.</p>

Każde zapytanie wysyłane przez Claude Code niesie całą rozmowę. Cache promptów sprawia, że każdy token jest tani, ale rozmowa jest czytana ponownie przy każdym zapytaniu, więc długa rozmowa kosztuje więcej z każdą turą. Kompaktowanie zastępuje rozmowę podsumowaniem i każde zapytanie po nim niesie mniej. Claude Code kompaktuje sam tylko blisko limitu okna kontekstu albo po mniej więcej godzinie bezczynności. W oknie 1M zostaje więc długi odcinek, w którym każde zapytanie płaci za kilkaset tysięcy tokenów.

Strona kontekstu pokazuje, gdzie stoi rozmowa, i mówi, kiedy kompaktowanie oszczędziłoby więcej, niż kosztuje. Jak wyceniliśmy je na prawdziwych transkryptach, opisuje [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pl.md#kompaktowanie-przy-progu).

## Spis treści

- [Co robi kompaktowanie](#co-robi-kompaktowanie)
- [Pierwsze kroki](#pierwsze-kroki)
- [Jak to działa](#jak-to-działa)
  - [Próg i podstawa](#próg-i-podstawa)
  - [Kiedy czeka](#kiedy-czeka)
  - [Podpowiedź](#podpowiedź)
  - [Samo](#samo)
- [Ustawienia](#ustawienia)
  - [Globalnie albo ta sesja](#globalnie-albo-ta-sesja)
- [Co zyskujesz i kiedy](#co-zyskujesz-i-kiedy)
- [Strona w panelu](#strona-w-panelu)
- [Ryzyka](#ryzyka)
- [Czego nie robi](#czego-nie-robi)
- [Koszt i dane](#koszt-i-dane)

## Co robi kompaktowanie

- **Każde zapytanie czyta całą rozmowę** z cache promptów. W Claude Opus 5.5 odczyt z cache kosztuje $0.20 za milion tokenów, więc rozmowa o 450k tokenów kosztuje około $0.09 na zapytanie za samo przeczytanie, przed jakąkolwiek pracą.
- **`/compact` wysyła rozmowę do modelu raz i prosi o podsumowanie.** Rozmowa toczy się dalej od podsumowania. W naszym teście na żywo 452 567 tokenów zmieniło się w 17 005 w 48 sekund, za około $0.41.
- **To, co zapytanie niesie zaraz po nim, to podstawa:** narzędzia, instrukcje i podsumowanie. W naszych transkryptach wynosiła 67–139k tokenów.
- **Kompaktowanie ma swoją cenę:** wywołanie podsumowania, nową podstawę zapisaną do cache, czekanie (83 sekundy w medianie naszych transkryptów) i szczegóły, które przepadają, więc Claude może ponownie czytać pliki.
- **Claude Code kompaktuje sam** blisko limitu okna (w naszych transkryptach przy 93–97%) i po mniej więcej godzinie bezczynności, tuż przed wygaśnięciem cache.

## Pierwsze kroki

Naciśnij w panelu `t`, potem `Kontekst`. Nie ma nic do ustawiania: domyślnie panel kompaktuje sam przy 50%, z własnymi ustawieniami tej sesji.

1. Pierwszy wiersz strony, `Kontekst`, pokazuje udział i tokeny. Naciśnij go, by kompaktować teraz: panel poprosi o potwierdzenie (`► kompaktuj teraz`).
2. Przy progu panel uruchamia `/compact` na końcu tury; log to odnotowuje.
3. Żeby decydować samemu, wyłącz `Samo`: zamiast tego przychodzi podpowiedź (toast, opadający dzwonek, pulsujące `▾` w nagłówku), a ty otwierasz stronę i decydujesz.

`▾` przed udziałem kontekstu w nagłówku otwiera to samo potwierdzenie z drzewa.

## Jak to działa

### Próg i podstawa

Na końcu każdej głównej tury panel odczytuje kontekst, który Claude Code zmierzył dla tej tury, i porównuje go z punktem:

- **Punkt** to większa z dwóch wartości: udział okna wyznaczony progiem (domyślnie 50%) oraz ostatnia podstawa plus 200k tokenów.
- **Nigdy powyżej 90%:** tam pierwsze jest własne kompaktowanie Claude Code, więc panel je zostawia.

Trzy przykłady, przy podstawie 78k tokenów:

| Okno | Próg | Punkt |
|---|---|---|
| 1M | 50% | 500k tokenów (próg) |
| 1M | 20% | 278k tokenów (podstawa + 200k) |
| 200k | dowolny | brak: podstawa + 200k leży powyżej 90%, więc własne kompaktowanie Claude Code wystarcza |

**Podstawa** to pierwsze zmierzone zapytanie po kompaktowaniu. Dopóki nie widać żadnego kompaktowania, jest nią pierwszy pomiar sesji, najwyżej 100k tokenów (wznowiona lub przeładowana sesja najpierw mierzy całą rozmowę). Między kompaktowaniem a następnym zapytaniem jeszcze jej nie ma: strona mówi `mierzona przy następnym żądaniu`.

### Kiedy czeka

Panel decyduje tylko na końcu tury i tylko wtedy, gdy spełnione jest wszystko to:

- kontekst jest zmierzony, a nie jest szacunkiem `~`, który Claude Code podaje przed odpowiedzią;
- nie pracuje żaden subagent ani przebieg workflow: jego wynik trafiłby do rozmowy już podsumowanej;
- żadne kompaktowanie nie czeka ani nie trwa;
- ostatnie kompaktowanie było co najmniej 10 minut temu.

Włączenie `Samo` samo z siebie niczego więc nie uruchamia: decyduje koniec następnej odpowiedzi. Gdy kontekst przekroczy punkt, wiersz `Następne` na stronie mówi, co nastąpi: `na końcu tury: kompaktowanie`, `na końcu tury: podpowiedź` albo `osiągnięto`, gdy podpowiedź już przyszła.

### Podpowiedź

Z wyłączonym `Samo` panel raz na cykl, czyli do następnego kompaktowania, mówi, że kompaktowanie się opłaca:

- **toast:** `Kontekst 52%: kompaktowanie teraz oszczędza ~$0.08 na żądanie · ▾ w nagłówku`;
- **opadający dzwonek** (`Kompaktowanie` na stronie dźwięków);
- **`▾` w nagłówku** przed udziałem kontekstu pulsuje aż do kompaktowania;
- **strona kontekstu** pokazuje udział w wierszu `Kontekst` na żółto z `▲`, a pod nim `▲ warto skompaktować: ~$0.08 mniej na żądanie`; wiersz `Kontekst` na stronie optymalizacji i `t` w wierszu klawiszy też pokazują `▲`.

Oszczędność to tokeny ponad podstawą po cenie odczytu z cache danego modelu. To szacunek, przed tym, co kompaktowanie traci.

### Samo

Z włączonym `Samo` (domyślnie) panel w punkcie sam uruchamia `/compact` na końcu tury, jakby wpisane. Nie przychodzi ani toast, ani dźwięk; log to odnotowuje (`skompaktowany (samo · 45%)`). Jeśli polecenie się nie uruchomi, toast mówi dlaczego.

## Ustawienia

Na stronie kontekstu, pod jej stanem:

| Ustawienie | Domyślnie | |
|---|---|---|
| `Próg` | 50% | Udział okna, od którego kompaktowanie się opłaca: od 20% do 90% co 5, albo wyłączony. |
| `Samo` | wł. | W punkcie panel sam uruchamia `/compact` na końcu tury, zamiast podpowiedzi. Kosztuje to wywołanie podsumowania. |
| `Dźwięk` | wł. | Dzwonek podpowiedzi, raz na cykl. Przełącza go też strona dźwięków (`Kompaktowanie`). |
| `Toast` | wł. | Toast podpowiedzi, raz na cykl. |

Przy wyłączonym progu pozostałe trzy czekają: są przygaszone i zachowują swoje wartości. Z włączonym `Samo` czekają dźwięk i toast. W `/config` opcje to `compactAt`, `compactAuto`, `soundCompact` i `compactToast`.

### Globalnie albo ta sesja

Wiersz nad nimi, `Ustawienia  ○ Globalne  ● Ta sesja`, wybiera, które ustawienia obowiązują w tej sesji:

- **Globalne:** opcje powyżej, takie same w każdej sesji, tak jak trzyma je `/config`. Zmiana tutaj trafia do `/config`.
- **Ta sesja:** własne ustawienia sesji, niezależne od `/config`. Obowiązują domyślnie (od 0.2.1), więc zmiana zrobiona tutaj zostaje w tej sesji.
- **Sesja startuje z obydwoma jednakowymi**, wziętymi z opcji globalnych w ich ówczesnym stanie, przy czym obowiązują jej własne, i trzyma je w swoim zapisie: `/resume` kontynuuje z nimi. Zmiana zrobiona w innej sesji dociera do nowych sesji tylko wtedy, gdy trafiła do globalnych.

## Co zyskujesz i kiedy

Odtworzenie naszych własnych lokalnych transkryptów wyceniło regułę, zanim ją zbudowano (metoda i tabele są w [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pl.md#kompaktowanie-przy-progu)):

- **Przy 50%** oszczędziło 15.2% kosztu głównych rozmów w mierzonym repozytorium, dodając 18 kompaktowań i 24 minuty czekania w ciągu 60 dni; we wszystkich projektach na tym samym komputerze 17.5%.
- **Przy 40%** oszczędziło około pięciu punktów procentowych więcej, ale przy mniej więcej o połowę większej liczbie kompaktowań i o połowę dłuższym czekaniu (28 kompaktowań zamiast 18). Poniżej 40% oszczędność prawie nie rośnie.
- **Jedno kompaktowanie szybko się zwraca w długiej rozmowie.** W naszym teście na żywo odczyt zapytania przy 452k tokenów kosztował około $0.09, a przy nowej podstawie 78k około $0.016. Kompaktowanie za około $0.41 zwróciło się po mniej więcej sześciu zapytaniach.

Najbardziej opłaca się w długich rozmowach w oknie 1M, które trwają dalej po kompaktowaniu. Mało albo wcale nie opłaca się w krótkiej rozmowie, w sesji, która zaraz się skończy, ani w oknie 200k, gdzie zabezpieczenie trzyma je wyłączone. Może też kosztować więcej, niż oszczędza, gdy praca potrzebuje właśnie omawianych szczegółów: długi wątek debugowania, niedokończona edycja w wielu plikach.

Liczby z odtworzenia są górną granicą dla pieniędzy: nie widzi ono plików czytanych ponownie po kompaktowaniu, utraconych szczegółów ani jakości odpowiedzi. Tam, gdzie one ważą więcej, wyłącz `Samo`: panel daje wtedy tylko podpowiedź.

## Strona w panelu

Naciśnij `t`, potem `Kontekst`. Strona, od góry:

| Wiersz | Co pokazuje |
|---|---|
| `Kontekst` | Udział i tokeny względem okna (`~`, dopóki to szacunek), `▲` i żółty udział od 75% albo z podpowiedzią. Naciśnij, by kompaktować, po potwierdzeniu. Gdy kompaktowanie czeka lub trwa: `‖ w kolejce`, potem `kompaktowanie`. |
| `▲ warto skompaktować` | Z podpowiedzią: ile kompaktowanie teraz oszczędza na zapytaniu. |
| `Podstawa` | Co zapytanie niosło zaraz po ostatnim kompaktowaniu, albo `mierzona przy następnym żądaniu`. |
| `Następne` | Gdzie leży punkt (`od ~500.0k`); gdy kontekst go przekroczy, co nastąpi na końcu tury; `własne Claude Code, blisko limitu`, gdy punkt leży powyżej 90%. |
| `Ostatnie kompaktowanie` | Jak dawno temu, ktokolwiek je uruchomił. |
| `Ustawienia` | Które ustawienia obowiązują: `Globalne` albo `Ta sesja`. |
| `Próg`, `Samo`, `Dźwięk`, `Toast` | Obowiązujące ustawienia, każde z wierszem objaśnienia. |

`h` otwiera pomoc strony, która objaśnia każdy wiersz; `t` wraca do strony optymalizacji.

## Ryzyka

- **Kompaktowanie usuwa szczegóły.** Model może ponownie czytać pliki, pytać jeszcze raz, a czasem się pomylić. Domyślnie panel kompaktuje sam, a jego pomoc mówi, ile to kosztuje; tam, gdzie praca potrzebuje szczegółów, wyłącz `Samo`, by zamiast tego dostać podpowiedź.
- **Czekanie.** Kompaktowanie trwa około 80 sekund. Zaczyna się na końcu tury, a wiadomość wpisana w międzyczasie czeka w kolejce.
- **Podpowiedź mogłaby być natrętna**, gdyby przychodziła często. Zabezpieczenie ponad podstawą i 10-minutowa przerwa ją przerzedzają, a przychodzi raz na cykl.
- **Claude Code może zmienić własne kompaktowanie.** Sufit 90% i pomiar podstawy nie zależą od tego, jak kompaktuje.

## Czego nie robi

- **Kilku stałych poziomów.** Zastępuje je zabezpieczenie ponad ostatnią podstawą, w każdym oknie.
- **Kompaktowania subagentów.** Tylko głównej rozmowy.
- **Kompaktowania w trakcie tury.** Tylko na końcu tury.
- **Zmiany ustawień ani zmiennych środowiskowych Claude Code.** Opcje, których używa, są opcjami moda, w `/config`.
- **Kompaktowania przy bezczynności.** Claude Code robi to sam, po mniej więcej godzinie.

## Koszt i dane

- **Strona nic nie kosztuje.** Czyta użycie, które Claude Code zgłasza dla sesji; żadnego wywołania modelu, żadnego wywołania sieciowego.
- **Kompaktowanie kosztuje wywołanie podsumowania**, uruchomione w twojej sesji jakby wpisane: w naszym teście na żywo około $0.41 przy 452k tokenów w Claude Opus 5.5 (w cenach API).
- **Co przechowuje:** opcje globalne w ustawieniach użytkownika Claude Code (`/config`) i dwa zestawy ustawień tej sesji w zapisie sesji we własnym magazynie moda. Żadnego tekstu rozmowy.
