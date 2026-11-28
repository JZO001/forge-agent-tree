# Informacje o wydaniach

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
