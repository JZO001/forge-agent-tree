# Agent Tree // Forge

**Widzisz wszystko. Kontrolujesz każdego agenta. Wydajesz mniej tokenów.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#instalacja)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#instalacja)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#instalacja)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#zobacz-w-działaniu)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#użycie)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#jak-się-zachowuje)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#zobacz-w-działaniu)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#użycie)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#baza-wiedzy)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#dieta-tokenowa)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Twoje centrum dowodzenia dla Claude Code.*

Obserwowalność w czasie rzeczywistym · Interaktywne zarządzanie agentami · Natywna integracja z terminalem

**Agent Tree // Forge** to mod (plugin) dla [Claude Code](https://claude.com/claude-code), który dodaje do jego terminala panel boczny na żywo. Panel pokazuje wszystko, co bieżąca sesja uruchamia, jako jedno drzewo: główną rozmowę, każdego subagenta i przebieg workflow oraz wywołania advisora. Każdy z nich ma swój model, effort, stan, bieżące narzędzie i zużycie kontekstu, pod nagłówkiem z kontekstem sesji, limitami użycia i kosztem.

**Do czego się przydaje**

**Zobacz, na co idą twoje tokeny. Potem wydawaj ich mniej.**

W długiej sesji Claude Code każde zapytanie płaci od nowa za wszystko, co niesie: instrukcje projektu, listę narzędzi i całą rozmowę. Agent Tree // Forge pokazuje, na co idą pieniądze, i wycina to, co niepotrzebne.

| Funkcja | Ile nam zaoszczędziła | Jej cena |
|---|---|---|
| [Baza wiedzy](#baza-wiedzy): mały rdzeń; resztę czyta tylko zadanie, które jej potrzebuje | **20% kosztu** w tygodniu prawdziwej pracy ($123 z $604) | przebiegi skilli, gdy je uruchomisz |
| [Kompaktowanie przy progu](#kompaktowanie-przy-progu): w oknie 1M kompaktuje samo przy 50% | **15–18% kosztu głównych rozmów** w odtworzeniu prawdziwych transkryptów (górna granica) | wywołanie podsumowania (u nas około $0.41, z 452k tokenów do 17k) |
| [Dieta tokenowa](#dieta-tokenowa): po naciśnięciu pomija to, czego projekt nigdy nie używa | **około 4.8k tokenów z każdego zapytania**, u nas około $9 tygodniowo | nic: nie wywołuje żadnego modelu |

Te trzy wycinają różne części zapytania (instrukcje, rozmowę, listę narzędzi), więc działają obok siebie, ale ich udziały odnoszą się do różnych całości i nie sumują się. Liczby pochodzą z naszej własnej pracy, a twoje mogą być inne: dlatego optymalizator bazy wiedzy najpierw wylicza, z własnej pracy twojego projektu, czy podział się opłaca. Każdy pomiar jest publiczny, z metodą, kosztem i błędami: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pl.md).

**Podgląd i sterowanie**
- **Co Claude robi, na żywo:** każdy agent, subagent i przebieg workflow w jednym drzewie: jego model, effort, stan i narzędzie, które właśnie uruchamia.
- **Użycie na pierwszy rzut oka:** okno kontekstu, limity użycia 5-godzinne i 7-dniowe z czasami resetu, szacowany koszt i wywołania advisora.
- **Sterowanie z panelu:** przełączyć model, effort lub advisora sesji, wybrać, co dostają nowi subagenci, przenieść działającego agenta na inny model, wysłać agentowi wiadomość albo skompaktować rozmowę jednym naciśnięciem.
- **Agent, który utknął:** `↻3` obok agenta, gdy ten sam błąd wrócił trzy razy, więc widzisz to, zanim spali więcej tokenów.
- **Aktualne instrukcje projektu:** skille, które z samej pracy zakładają, sprawdzają i rozbudowują bazę wiedzy wczytywaną przez Claude Code do każdej sesji.

**Gdzie i na czym**
- Claude Code 2.1.328 lub nowszy, w interfejsie terminalowym, w Windows, macOS lub Linux. Działa na API modów Claude Code, które jest we wczesnym dostępie i może się zmieniać między wydaniami.
- Panel dokuje się obok czatu w trybie pełnoekranowym, gdy terminal jest wystarczająco szeroki (około 110 kolumn); w przeciwnym razie otwiera go `/tree` (zobacz [Panel się nie pokazuje?](#panel-się-nie-pokazuje-wpisz-tree)).
- Jego interfejs mówi w 24 językach. Występuje w wyglądzie sci-fi, Forge HUD, lub klasycznym, z opcjonalnymi dźwiękami i powiadomieniami.

Obserwuje i niczego nie zmienia, dopóki czegoś nie wybierzesz w panelu (narzędzie, które Dieta tokenowa pomija, także tylko po twoim naciśnięciu). Nie wykonuje własnych wywołań modelu: skille bazy wiedzy i `/compact` działają w twojej sesji, gdy je naciśniesz, gdy mod kompaktuje rozmowę przy progu (domyślnie włączone; jeden przełącznik to wyłącza), albo, przy jednej z dwóch opcji domyślnie wyłączonych, gdy mod sam uruchomi skill. Jego jedynym wywołaniem sieciowym jest codzienne sprawdzenie własnej aktualizacji, które możesz wyłączyć (zobacz [Aktualizacje](#aktualizacje) i [PRIVACY.md](../PRIVACY.md)).

---

## Spis treści

- [Co nowego?](#co-nowego)
- [Zobacz w działaniu](#zobacz-w-działaniu)
- [Instalacja](#instalacja)
  - [Panel się nie pokazuje? Wpisz `/tree`](#panel-się-nie-pokazuje-wpisz-tree)
- [Jak się zachowuje](#jak-się-zachowuje)
- [Wygląd i dźwięk](#wygląd-i-dźwięk)
- [Powiadomienia w Windows](#powiadomienia-w-windows)
- [Użycie](#użycie)
- [Opcje](#opcje)
  - [Globalnie czy tylko ta sesja](#globalnie-czy-tylko-ta-sesja)
- [Aktualizacje](#aktualizacje)
- [Baza wiedzy](#baza-wiedzy)
- [Dieta tokenowa](#dieta-tokenowa)
- [Kompaktowanie przy progu](#kompaktowanie-przy-progu)
- [Optymalizacja tokenów](#optymalizacja-tokenów)
- [Rozwój](#rozwój)
- [Słowa kluczowe](#słowa-kluczowe)
- [Wesprzyj projekt](#wesprzyj-projekt)
- [Licencja](#licencja)

---

## Co nowego?

Co zmieniło się w każdej wersji, od najnowszej, jest w [RELEASE_NOTES.md](RELEASE_NOTES.pl.md). Przewodniki po skillach bazy wiedzy, Diecie tokenowej i stronie kontekstu są także w [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pl.md), [TOKEN_DIET.md](TOKEN_DIET.pl.md), [CONTEXT.md](CONTEXT.pl.md) oraz o tym, jak mierzymy, ile oszczędzają, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pl.md).

## Zobacz w działaniu

**Film.** Krótki film z angielskim komentarzem pokazuje drzewo agentów przy pracy. Kliknij obrazek, aby obejrzeć film na YouTube. Baza wiedzy, Dieta tokenowa i strona kontekstu mają po filmie we własnych sekcjach poniżej.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Film: drzewo agentów, 1 minuta 24 sekundy"></a></p>

**Drzewo** (1:24). Każdy agent w jednym drzewie, nagłówek, agent czekający na zatwierdzenie albo utknięty na błędzie, sterowanie z panelu, przebieg workflow.

<p align="center"><img src="hud-working.gif" width="588" alt="Forge HUD, gdy Claude pracuje: nagłówek z modelem, kontekstem, limitami i advisorem; drzewo agentów z kometą biegnącą po jego liniach; log wpisujący swój najnowszy wiersz"></p>

**Gdy Claude pracuje.** Nagłówek podsumowuje sesję: model i effort, wypełnienie kontekstu, limity użycia i advisora. Pod nim każdy agent to wiersz z modelem, bieżącym narzędziem i zużyciem kontekstu, a kometa biegnie po liniach drzewa. Agent, który wciąż wpada w ten sam błąd, dostaje żółte `↻` i licznik (tu explorer, `↻4 · ten sam błąd 4×`). Log na dole wpisuje to, co się właśnie wydarzyło.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Panel wyboru rozwijający się pod nagłówkiem: model sesji, ten w użyciu podświetlony"><br><b>Panele wyboru.</b> <code>▾</code> otwiera panel pod nagłówkiem: model, effort lub advisora sesji albo to, co dostają nowi subagenci. Wybór uruchamia to samo polecenie, które byś wpisał (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), a nagłówek pokazuje go jako oczekujący, dopóki nie zacznie działać.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Panel wiadomości na dole panelu: wiersz effort i wiadomość wpisywana do agenta"><br><b>Wiadomość do agenta.</b> <code>✎</code> w wierszu agenta otwiera panel wiadomości na dole panelu. Działający agent czyta wiadomość przy następnym kroku, a zakończony jest nią wznawiany, z effort wybranym nad polem.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Przebieg workflow jako jeden wiersz z jego agentami pod nim i paskiem składu ich stanów"><br><b>Przebiegi workflow.</b> Przebieg workflow to jeden wiersz: jego nazwa, agenci policzeni według stanu, jego czas i pasek składu ich stanów. Jego agenci przy pracy wiszą pod nim, a naciśnięcie wiersza pokazuje wszystkich.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Puste drzewo z radarem omiatającym obok słów Brak subagentów"><br><b>Puste drzewo.</b> Dopóki nie wystartuje pierwszy subagent, radar omiata obok „Brak subagentów.” Nagłówek i log działają jak zawsze.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Strona bazy wiedzy: co wczytuje każda sesja, ocena ostatniego przeglądu, przyciski skilli i opcje; szybki przegląd czeka na turę, działa i zmienia ocenę na zostawić"><br><b>Strona bazy wiedzy.</b> <code>t</code>, potem <code>Baza wiedzy</code>: co wczytuje każda sesja, ocena ostatniego przeglądu i co się zmieniło, z przyciskiem dla każdego skilla. Tu <code>► szybki</code> czeka na koniec tury Claude, działa, a jego ocena zmienia się z „uporządkować ręcznie” na „zostawić”.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Dieta tokenowa: cztery nowe propozycje na stronie optymalizacji, potem jej strona; serwer i narzędzie zostają pominięte, a narzędzie zostaje przywrócone"><br><b>Dieta tokenowa.</b> <code>t</code>, potem <code>Dieta tokenowa</code>: co niesie każde zapytanie, a projekt nigdy tego nie używa. Tu strona optymalizacji pokazuje <code>▲ 4 nowe</code>; na stronie serwer MCP i narzędzie wbudowane są pomijane przez <code>► pomiń</code>, a narzędzie wraca przez <code>↺ przywróć</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Sekwencja uruchamiania: tytuł się wpisuje, systemy zgłaszają OK, potem panel sam się rysuje"><br><b>Uruchamianie.</b> Gdy panel otwiera się po raz pierwszy, Forge HUD się uruchamia: tytuł się wpisuje, systemy zgłaszają gotowość, potem panel sam się rysuje. Opcja Ruch albo ustawienie ograniczonego ruchu Claude Code wygasza ten i każdy inny efekt.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Instalacja

Z terminala:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Wewnątrz sesji:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Panel się nie pokazuje? Wpisz `/tree`

Panel otwiera się sam tylko wtedy, gdy startuje sesja, w trybie pełnoekranowym Claude Code, w terminalu szerokim na około 110 kolumn lub więcej. Gdziekolwiek indziej z początku nic się nie pokazuje i to jest oczekiwane:

- **Wpisz `/tree` w prompcie.** Otwiera panel: obok czatu w szerokim terminalu pełnoekranowym, w innym razie w wierszach nad promptem. `/tree close` go zamyka, a `/tree` go przywraca.
- **Dopiero co zainstalowałeś w trwającej sesji?** Uruchom najpierw `/reload-plugins` albo zrestartuj Claude Code, żeby mod się wczytał.
- **Brak polecenia `/tree`?** Jeśli inny plugin już używa tej nazwy, polecenie moda to `/forge-tree`.
- **Otwórz przy starcie** (opcja, domyślnie włączona; `o` w panelu albo `/config`) decyduje, czy w ogóle otwiera się sam.

## Jak się zachowuje

Mod obserwuje. Zmienia coś tylko wtedy, gdy wybierzesz to w panelu:
- model, effort lub advisora sesji (uruchamia za ciebie `/model`, `/effort` lub `/advisor`, jakby wpisane);
- model i effort, które dostają nowi subagenci, dla sesji;
- model działającego subagenta, od jego następnego zapytania;
- wiadomość, którą wysyłasz agentowi z panelu, i effort, z którym idzie;
- własne opcje moda, na jego stronie opcji (tak jak ustawia je `/config`);
- kompaktowanie rozmowy, gdy potwierdzisz je w jego panelu (uruchamia `/compact`, jakby wpisane; trwająca tura wstrzymuje je do swojego końca);
- kompaktowanie przy progu, który ustawisz, z włączonym przełącznikiem `Samo` (domyślnie włączonym; po wyłączeniu zamiast tego przychodzi podpowiedź; zobacz [Kompaktowanie przy progu](#kompaktowanie-przy-progu));
- skill bazy wiedzy, z `►` na jego stronie (uruchamia skill, jakby wpisany);
- dwa ustawienia zasad bazy wiedzy projektu (`AI/README.md`): tryb nauki i limity rozmiaru, każde najpierw z kopią zapasową.

Tylko trzy opcje pozwalają modowi samemu coś uruchomić: dwie skill bazy wiedzy, obie domyślnie wyłączone (zobacz [Baza wiedzy](#baza-wiedzy)), i jedna kompaktowanie, domyślnie włączona (zobacz [Kompaktowanie przy progu](#kompaktowanie-przy-progu)). Każdy inny hook przekazuje swoje zdarzenie dalej bez zmian, tak samo jak usterka w modzie.

## Wygląd i dźwięk

Występuje w wyglądzie sci-fi, **Forge HUD**: pasek tytułu z lampką stanu, opisane szyny między grupami, paski LED, główna sesja jako fioletowy rdzeń u korzenia drzewa, panele w narożnych nawiasach, neonowa paleta i granatowa płyta w ciemnym motywie. I się rusza: kometa biegnie po każdej linii drzewa, rdzeń bije, gdy Claude pracuje, nowe wiersze logu same się wpisują, nazwa nowego agenta się materializuje, zakończony błyska, zawiedziony się zakłóca, panele się rozwijają, przechodzi linia skanowania, radar omiata puste drzewo, a panel uruchamia się przy pierwszym otwarciu. Klasyczny wygląd jest o jedną opcję dalej, a opcja Ruch wygasza to wszystko. Może też odtwarzać **dźwięki sci-fi** dla tego, co się dzieje: wywołanie advisora, start, koniec, awaria lub oczekiwanie agenta, koniec tury, czerwony alarm, kontekst, który osiągnął próg kompaktowania, uruchomienie panelu. Są domyślnie włączone, z wyjątkiem wywołania advisora i startu nowego agenta; każdy ma własny przełącznik.

Wysyła też **powiadomienia** przez własny kanał powiadomień Claude Code, więc docierają do ciebie także poza terminalem: gdy agent na ciebie czeka, agent lub przebieg workflow zawiedzie, przebieg workflow się skończy, główna odpowiedź na twój prompt jest gotowa (nie gdy zatrzymałeś ją Esc ani dla tury, którą obudziło zadanie w tle) albo wzrośnie czerwony alarm. Powiadomienie danego rodzaju przychodzi najwyżej co 10 sekund (ustawienie Odstęp na stronie powiadomień: wył., 5, 10, 20, 30 lub 60 sekund); to, co przychodzi w międzyczasie, jest scalane w następne. W aplikacji Claude na pulpit powiadomienie pokazuje się tylko wtedy, gdy nie wróciłeś do sesji w ciągu 20 sekund (albo odstępu, gdy jest krótszy); terminal pokazuje je od razu, jak pozwala jego kanał powiadomień. Tam, gdzie Claude Code nie ma kanału w terminalu (na przykład Windows Terminal), w Windows mod sam pokazuje je jako powiadomienie Windows (zobacz [Powiadomienia w Windows](#powiadomienia-w-windows)). Są domyślnie włączone, a każde ma własny przełącznik; strona powiadomień pokazuje, co wyszło z ostatniego.

## Powiadomienia w Windows

Claude Code wysyła powiadomienie kanałem, który wskazują jego ustawienia (`/config` → Notifications). Pozostawiony na `auto`, ten kanał nic nie znajduje w Windows Terminal, więc samo z siebie żadne powiadomienie by się tam nie pokazało. W takim przypadku mod pokazuje swoje powiadomienia sam:

- **Jako powiadomienie Windows**, przez Windows PowerShell, który jest w Windows 10 i 11 (nie trzeba instalować modułu). Windows wymienia je pod **Windows PowerShell**, z tytułem `Agent Tree // Forge`.
- **Po cichu**, bo mówią za nie własne dźwięki moda (przy włączonym Dźwięku).
- **Jedno na rodzaj** w centrum powiadomień: nowsze zastępuje starsze, więc się nie piętrzą.
- **Od razu**: terminal nie ma „tylko gdy cię nie ma”, więc przy domyślnych przełącznikach koniec każdej głównej odpowiedzi też je przynosi. Każde zdarzenie można wyłączyć na stronie powiadomień (`o`, potem `Zdarzenia powiadomień`).
- **Tylko tam, gdzie Claude Code nie ma kanału**: nigdy gdy wyłączyłeś powiadomienia w Claude Code ani gdy wybrałeś tam kanał, taki jak dzwonek terminala.
- **Windows decyduje, czy baner się pokaże**: w trybie Nie przeszkadzać albo przy wyłączonych powiadomieniach dla Windows PowerShell ląduje tylko w centrum powiadomień.

Strona powiadomień pokazuje, co wyszło z ostatniego, pod swoim nagłówkiem (`ostatnio: ✓ wysłano jako powiadomienie Windows`, albo dlaczego nic nie pokazano), a `►` tam wysyła test dowolnego zdarzenia od razu.

## Użycie

- W trybie pełnoekranowym panel otwiera się obok czatu przy starcie sesji, jeśli terminal jest dość szeroki (około 110 kolumn lub więcej).
- W innym razie, albo po zamknięciu, otwórz go `/tree`. Zamknij go `/tree close`.
- Naciśnij `ctrl+x tab`, by przenieść fokus na panel. Potem:
  - `↑` / `↓` przesuwają między przyciskami panelu (wiersz agenta ma dwa lub trzy: wiersz, `✎` i model działającego agenta).
  - `Enter` lub klik otwiera transkrypt agenta w głównym widoku.
  - Wiersz `main` wraca do rozmowy.
  - `f` pokazuje lub ukrywa zakończonych agentów.
  - `l` pokazuje lub ukrywa log. Zarówno `f`, jak i `l` są zapamiętywane na następne sesje.
  - `o` otwiera stronę opcji: każdą opcję moda, przełączaną lub krokowaną naciśnięciem (`wł.`/`wył.`, `− 5 +`), i język. Wybory trafiają do ustawień Claude Code, tak jak zapisuje je `/config`, dla każdej sesji. Jej wiersz `Zdarzenia dźwiękowe ▸` otwiera stronę dźwięków: każdy dźwięk z `►`, by go posłuchać od razu, i własnym przełącznikiem. Jej wiersz `Zdarzenia powiadomień ▸` otwiera stronę powiadomień: każde powiadomienie z `►`, by wysłać test od razu (toast mówi, czy wyszedł i którym kanałem), i własnym przełącznikiem.
  - `t` otwiera stronę optymalizacji, wiersz na każdy sposób, by zużyć mniej tokenów. `Baza wiedzy` otwiera stronę bazy wiedzy (zobacz [Baza wiedzy](#baza-wiedzy)), a `Kontekst` stronę kontekstu: kompaktuj teraz oraz próg, od którego panel mówi, że kompaktowanie się opłaca (zobacz [Kompaktowanie przy progu](#kompaktowanie-przy-progu)). Żółte `▲` obok `t` mówi, że któraś z nich wymaga spojrzenia.
  - `h` otwiera legendę; mówi też, jak zamknąć panel (`/tree close`) i otworzyć go ponownie (`/tree`). Na stronie (opcje, dźwięki, powiadomienia, optymalizacje, baza wiedzy, kontekst) `h` otwiera pomoc tej strony, która objaśnia każdy jej wiersz i przycisk.
  - Pomoc lub strona wyższa niż panel jest stronicowana: `j` przechodzi o stronę w dół, `k` o stronę w górę, a wiersz `▲  ▼  9–16 / 34` nad klawiszami robi to samo. Nic nie jest pomijane.
  - Na stronach to, co można nacisnąć, jest cyjanowe: `►` uruchamia coś od razu, `●` oznacza używaną wartość, a `○` inną, którą wybiera naciśnięcie.
- `▾Opus 5.5 · ▾xhigh` w drugim wierszu: naciśnij model lub effort, by wybrać inny w panelu pod nagłówkiem. Panel uruchamia za ciebie `/model` lub `/effort`, więc Claude Code zapisuje wybór także jako domyślny dla nowych sesji, tak jak przy ich wpisaniu. Dopóki nie zacznie działać, wiersz pokazuje go jako oczekujący (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: naciśnij, by wybrać advisora (Fable, Opus, Sonnet) albo go wyłączyć; panel uruchamia za ciebie `/advisor`.
- `▾47%` w wierszu kontekstu: naciśnij, by skompaktować rozmowę. Panel pod nagłówkiem mówi, co kompaktowanie czyta, i prosi o potwierdzenie (`► kompaktuj teraz`); panel uruchamia wtedy za ciebie `/compact`. Gdy Claude pracuje, czeka na koniec tury (`‖ w kolejce`), potem wiersz mówi `kompaktowanie`. Gdy kontekst osiągnął próg kompaktowania, `▾` pulsuje (zobacz [Kompaktowanie przy progu](#kompaktowanie-przy-progu)).
- `agenci  model: ▾auto   effort: ▾auto`: co dostają nowi subagenci, tylko w tej sesji. Model wybrany tutaj obowiązuje nawet tam, gdzie Claude prosi o inny (nie dla forków, wznowionych przebiegów ani agentów workflow). Effort wybrany tutaj idzie z każdym zapytaniem subagentów, którzy wystartują potem; agenci już przy pracy zachowują swój. `/resume` przywraca wybór sesji.
- `▾Haiku 5.5 · low` w wierszu działającego subagenta: naciśnij model, by przełączyć tego agenta na inny od jego następnego zapytania (`auto` oddaje mu jego własny). Nowy model czyta kontekst agenta ponownie po swojej cenie. Reszta wiersza wciąż otwiera transkrypt agenta. Effort działającego agenta nie może być przełączony: Claude Code zachowuje poziom, z którym jego przebieg wystartował.
- `✎` w wierszu agenta: napisz do tego agenta wiadomość. Ramkowy panel otwiera się na dole panelu, z effort, z którym ją wysłać (`auto` zachowuje własny agenta), a pod nim pole o trzech wierszach, które się przewija (`↑` / `↓` poruszają się w nim); `Enter` wysyła, `Shift+Enter` zaczyna nowy wiersz, `×` zamyka. Działający agent czyta ją przy następnym zapytaniu; zakończony jest nią wznawiany. Log odnotowuje każdą wysłaną wiadomość; ta, która nie dotarła, zostawia panel otwarty i mówi dlaczego. To, co wpisałeś, jest zachowane, gdy panel jest zamknięty.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` to przebieg workflow: jeden wiersz dla całego przebiegu, z jego nazwą, czasem startu (gdzie jest miejsce), liczbą agentów, których wystartował, i ich stanem oraz jego czasem. Pod nim są agenci przy pracy, czekający lub zawiedzeni; zakończeni są tylko liczeni. Naciśnij wiersz, by pokazać wszystkich jego agentów, i jeszcze raz, by je zwinąć (`f` pokazuje wszystkich dla każdego przebiegu). Opis skryptu workflow jest w wierszu poniżej. Log odnotowuje, kiedy przebieg się zaczyna i jak się kończy, nie każdego z jego agentów. Agenci przebiegu nie przyjmują wiadomości ani przełączenia modelu: w teście wiadomość wysłana do jednego nie dotarła do workflow, lecz potem zaczęła drugi przebieg tego agenta.
- `+ n więcej` na dole drzewa, gdzie panel nie mieści każdego agenta: naciśnij, by przejść przez całe drzewo stronami, wiersz na agenta, z nagłówkiem i klawiszami zostającymi na miejscu. `▲` i `▼` przewracają stronę (każda strona zachowuje ostatni wiersz poprzedniej), `×` wraca. Gdy wszystko znów się mieści (wyższy panel, agenci się kończą), panel sam wraca.
- `▾en` na końcu górnego wiersza to język panelu. Naciśnij go (klik albo `ctrl+x tab`, strzałki i `Enter`) i wybierz jeden z 24 w panelu, który otwiera się pod nagłówkiem: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Wybór jest zachowany dla każdej sesji. Dopóki nie wybierzesz, panel podąża za ustawieniem `language` Claude Code, potem za językiem wyświetlania systemu, w ostateczności angielskim.

| Znak | Znaczenie |
|---|---|
| `⠹` | działa (spinner jest rysowany w kolorze modelu) |
| `✓` | gotowe (zielony) |
| `✗` | niepowodzenie |
| `■` | zatrzymano (żółty) |
| `◌` | start (w kolorze modelu) |
| `‖` | czeka |
| `○` | bezczynny (w kolorze modelu) |
| `◆` | wywołanie advisora (narzędzie po stronie serwera; Claude decyduje, kiedy je wywołać). Zaraz pod wierszem kontekstu blok advisora pokazuje jego model, ile wywołań wykonały sesja główna i agenci, ostatnie wywołanie (kto, jak dawno, jak długo) i średnią długość wywołań |
| `◆2` | przy agencie: dwa razy zapytał advisora |
| `ctx` | udział okna kontekstu jako pogoda, skala token-weather: ☀ <25% żółty, ☁ <50% cyjan, ☂ <75% niebieski, ☇ <90% magenta, ↯ 90%+ czerwony |
| `643.6k / 1M` | wiersz kontekstu: tokeny w użyciu nad oknem, tak jak zapisuje je pasmo token-weather |
| `▾47%` | udział kontekstu; naciśnij, by skompaktować rozmowę (uruchamia `/compact` po potwierdzeniu); pulsuje tam, gdzie kompaktowanie się opłaca (podpowiedź kompaktowania) |
| `‖ w kolejce` / `kompaktowanie` | kompaktowanie, o które poprosiłeś, czekające na koniec tury, potem działające; skill bazy wiedzy pokazuje `‖ w kolejce`, potem spinner, tak samo |
| `▲ +23.7k` / `▼` | jak kontekst urósł lub zmalał w ostatniej turze głównej (kompaktowanie go zmniejsza) |
| `~` | udział kontekstu to lokalny szacunek: zaraz po starcie, `/resume`, `/clear` lub kompaktowaniu, dopóki pierwsza odpowiedź go nie zmierzy |
| `≈$` | szacunek kosztu po stronie klienta, nie rachunek |
| `sesja` / `wszystko` | użycie planu, wiersz na okno (5 godzin sesji; tygodnia, który liczy użycie każdego modelu): pasek i udział zużyty (zielony, żółty od 60%, czerwony od 90%; oba to opcje), potem kiedy się zeruje, czas lokalny (inny dzień z nazwy: `piątek 18:12`) i za jak długo (`reset 16:24 · za 2h12min`). Wąskie panele nazywają je `5h` i `7d`. Wiersze pojawiają się, gdy odpowiedź zgłosi limity, i tylko na subskrypcji; od startu sesji pokazują się ostatnie znane, oznaczone `~` (okna już zresetowane pominięte), dopóki odpowiedź ich nie potwierdzi. `/resume` lub `/clear` je zachowuje: należą do konta, nie do sesji |
| `▾en` | język panelu; naciśnij, by wybrać jeden z 24 |
| `▾Opus 5.5` / `▾xhigh` | model i effort sesji; naciśnij, by je zmienić (uruchamia `/model` / `/effort`) |
| `→ Sonnet` | model lub effort, o który poprosił panel, dopóki nie zacznie działać |
| `◆ ▾Fable 5.2` | advisor; naciśnij, by go zmienić lub wyłączyć (uruchamia `/advisor`) |
| `agenci ▾auto` | co dostają nowi subagenci, w tej sesji: ich model i effort |
| `▾Haiku 5.5` | w wierszu działającego agenta: przełącz jego model od jego następnego zapytania |
| `▾→Sonnet` | przełączenie dla działającego agenta, dopóki nie pójdzie z nim zapytanie |
| `✎` | obok modelu agenta: wyślij mu wiadomość (zakończony jest wznawiany) |
| `▣` | przebieg workflow, jego agenci pod nim, w kolorze linii drzewa (czerwony, gdy zawiódł); naciśnij, by pokazać wszystkich jego agentów |
| `× 6  4✓ 1⠹ 1✗` | agenci przebiegu workflow: ilu wystartowało, potem ilu skończyło (zielony), pracuje (kolor modelu), zawiodło (czerwony); czekający `‖` i zatrzymani `■` na żółto |
| `▲  ▼  9–16 / 34  ×` | całe drzewo stronami, po naciśnięciu `+ n więcej`: przewróć stronę, które wiersze się pokazują z ilu, wstecz |
| `▲  ▼  9–16 / 34` | pomoc lub strona wyższa niż panel; `j` i `k` też przewracają stronę |
| `►` | na stronie: uruchamia coś od razu (skill, dźwięk, powiadomienie testowe, kompaktowanie) |
| `●` / `○` | na stronie: używana wartość / inna, którą wybiera naciśnięcie |
| `▲` obok `t` | jedna ze stron optymalizacji wymaga spojrzenia: baza wiedzy (przekroczony limit rozmiaru, ocena wymagająca pracy, kompaktowanie, z którego można się uczyć), Dieta tokenowa (nowe propozycje) lub kontekst (podpowiedź kompaktowania) |
| `↻3` obok agenta | ten sam błąd wrócił 3 razy w jego ostatnich wywołaniach (znak pętli Diety tokenowej; tylko obserwuje) |
| `· high` | effort, obok modelu sesji i każdego agenta: low, med, high, xhigh, max (wąski panel: lo, md, hi, xh, mx) |

## Opcje

Ustawia się je na stronie opcji panelu (`o`) albo z `/config`; oba zapisują je tak samo. Są **globalne**: Claude Code trzyma je w twoich ustawieniach użytkownika (`~/.claude/settings.json`, pod `pluginConfigs`), dla każdej sesji i każdego projektu. Kopia uruchomiona z `--plugin-dir` trzyma własne (`forge-agent-tree@inline`), osobno od zainstalowanej.

| Opcja | Domyślnie | |
|---|---|---|
| Otwórz przy starcie | wł. | Otwiera panel, gdy startuje sesja interaktywna |
| Forge HUD | wł. | Wygląd sci-fi; wył.: wygląd klasyczny. W jasnym motywie lub ANSI zachowuje nazwane kolory Claude Code i nie rysuje płyty |
| Ruch | wł. | Spinner, gdy Claude pracuje; światło biegnące po paskach o trzech lub więcej komórkach i puls w dół każdej linii drzewa, także bezczynnego. Ustawienie ograniczonego ruchu Claude Code też go wyłącza |
| Szerokość | 56 | Kolumny, o które prosi zadokowany panel; szerokość przeciągnięta ręcznie wygrywa |
| Wiersze logu | 5 | Ile wierszy logu pokazuje panel (od 0 do 20; wąski widok najwyżej jeden); 0 ukrywa log |
| Limity: żółty od | 60 | Udział (%), od którego pasek sesji lub wszystkich modeli robi się żółty, a lampka HUD pokazuje CAUTION |
| Limity: czerwony od | 90 | Udział (%), od którego robi się czerwony, a lampka pokazuje CRITICAL; powyżej żółtego |
| Dźwięk | wł. | Każdy dźwięk panelu naraz; każde zdarzenie ma własny przełącznik na stronie dźwięków: agent gotowy, błąd agenta, agent czeka, koniec tury, czerwony alarm, kompaktowanie i uruchomienie są włączone, wywołanie advisora i nowy agent wyłączone. macOS odtwarza je sam, Windows przez PowerShell, Linux przez `paplay` lub `aplay` |
| Powiadomienia | wł. | Każde powiadomienie naraz, przez kanał powiadomień Claude Code (`/config`); każde zdarzenie ma własny przełącznik na stronie powiadomień, wszystkie włączone: agent czeka, niepowodzenie, workflow ukończony, koniec tury, czerwony alarm; a Odstęp tam, domyślnie 10 sekund, mówi, jak często najwyżej przychodzi jeden rodzaj. Tekst nazywa agenta, przebieg workflow lub początek twojego promptu. W Windows, gdzie Claude Code nie ma kanału w terminalu, mod pokazuje je jako powiadomienie Windows przez PowerShell (zobacz [Powiadomienia w Windows](#powiadomienia-w-windows)) |
| Wiersz nad promptem | wł. | Gdy panel jest zamknięty, wiersz nad promptem czyta się jak wiersz token-weather, z własnym paskiem kontekstu panelu tam, gdzie token-weather rysuje swój wykres, a po nim agenci przy pracy: `☁ Pochmurno  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k ostatnia tura  ⠹ 2 działa · 1 czeka`. Gdzie jest też wiersz samego token-weather, ten zachowuje tylko agentów przy pracy |
| Automatyczna aktualizacja | wł. | Raz dziennie kopia zainstalowana z marketplace sprawdza w GitHubie nowszą wersję i ją instaluje (zobacz [Aktualizacje](#aktualizacje)) |
| Baza wiedzy: przegląd przez | script | Jak przegląd bazy wiedzy liczy, gdy uruchamia go jej strona: `script` (Node; dokładnie, mniej tokenów) lub `model` (bez Node; więcej tokenów, mniej dokładnie). `off` nie pokazuje na stronie liczb na żywo, tylko te z ostatniego raportu, i żadnej automatyki (zobacz [Baza wiedzy](#baza-wiedzy)) |
| Baza wiedzy: automatyka | wł. | Przelicza liczby strony bazy wiedzy przy starcie, po turze, która edytowała plik bazy wiedzy, i według jej minutnika; kłopot stawia żółte `▲` obok `t`. Tylko czyta pliki i nie kosztuje tokenów |
| Baza wiedzy: minutnik | 10 | Przy włączonej automatyce przelicza też co tyle minut (0, 5, 10 lub 30), żeby pokazała się też zmiana zrobiona w innym edytorze |
| Baza wiedzy: autoprzegląd | wył. | Przy włączonej automatyce, przy nowym kłopocie mod sam uruchamia szybki przegląd, raz dla każdego stanu bazy wiedzy, gdy Claude jest bezczynny. Kosztuje tokeny |
| Baza wiedzy: autonauka po kompaktowaniu | wył. | Po skompaktowaniu rozmowy mod sam uruchamia naukę na końcu tury, raz na kompaktowanie. Kosztuje tokeny |
| Dieta tokenowa | wł. | Mierzy, co każde zapytanie niesie, a ten projekt nigdy tego nie używa, z lokalnych transkryptów projektu; bez tokenów (zobacz [Dieta tokenowa](#dieta-tokenowa)) |
| Dieta tokenowa: znak pętli | wł. | `↻n` obok agenta, gdy ten sam błąd wrócił n razy w jego ostatnich 40 wywołaniach; tylko obserwuje |
| Dieta tokenowa: pomijanie narzędzi | wł. | Proponuje narzędzia i serwery MCP, których projekt nigdy nie użył; `► pomiń` usuwa jedno z sesji tego projektu, `↺ przywróć` je przywraca. Wył.: nic nie jest proponowane ani pomijane |
| Kompaktowanie: próg | 50 | Na końcu tury, od tego udziału (%) okna kontekstu, panel mówi, że kompaktowanie się opłaca: `▾` w nagłówku pulsuje, raz dźwięk i toast. Od 20 do 90 co 5 albo wył.; nigdy, zanim kontekst urośnie o 200k tokenów ponad ostatnią podstawę (zobacz [Kompaktowanie przy progu](#kompaktowanie-przy-progu)) |
| Kompaktowanie: samo | wł. | Przy progu mod sam uruchamia `/compact` na końcu tury, zamiast podpowiedzi; nigdy, gdy pracuje subagent lub przebieg workflow. Kosztuje wywołanie podsumowania, a szczegóły przepadają |
| Kompaktowanie: toast | wł. | Toast podpowiedzi, raz na cykl; żadnego, gdy mod kompaktuje sam. Jego dźwięk jest na stronie dźwięków (`Kompaktowanie`) |

### Globalnie czy tylko ta sesja

Co ustawia panel i jak długo to trwa:

| Zachowane | Co | Gdzie |
|---|---|---|
| **Globalnie**, każda sesja | opcje powyżej | ustawienia użytkownika Claude Code (`pluginConfigs`) |
| | język panelu (`▾en`) | własny magazyn moda |
| | model sesji (`▾Opus 5.5`), effort (`▾xhigh`) i advisor (`◆ ▾Fable`) | ustawienia Claude Code: panel uruchamia `/model`, `/effort` i `/advisor`, które zapisują je jako domyślne dla nowych sesji |
| | czy zakończeni agenci (`f`) i log (`l`) się pokazują | własny magazyn moda |
| | kiedy odbyło się ostatnie sprawdzenie aktualizacji (raz dziennie, zobacz [Aktualizacje](#aktualizacje)) | własny magazyn moda |
| **Ten projekt** | tryb nauki i limity rozmiaru bazy wiedzy | zasady projektu, `AI/README.md`, które zmienia strona bazy wiedzy (z kopią zapasową w `AI/.kb/`); dzielą je wszyscy, którzy pracują nad projektem, po zatwierdzeniu |
| | który stan bazy wiedzy mod sprawdził sam (Baza wiedzy: autoprzegląd) | własny magazyn moda, według folderu projektu |
| | pomiar Diety tokenowej, narzędzia, które pominąłeś lub zachowałeś | własny magazyn moda, według folderu projektu |
| **Tylko ta sesja** | model i effort, które dostają nowi subagenci (`agenci  model: ▾auto   effort: ▾auto`) | własny magazyn moda, według sesji: `/resume` je przywraca, nowa sesja startuje na `auto` |
| | działający subagent przełączony na inny model | ten agent, dopóki działa |
| | effort wysłany z wiadomością do subagenta | następne zapytania tego agenta |
| | ustawienia kompaktowania, gdy na stronie kontekstu obowiązuje `Ta sesja` (domyślnie) | zapis sesji: `/resume` je przywraca; nowa sesja startuje z kopią globalnych |
| | przebiegi workflow otwarte lub zwinięte, pokazany widok (drzewo, pomoc, strona) | do końca sesji |

## Aktualizacje

Claude Code aktualizuje pluginy z marketplace tylko tam, gdzie ten marketplace ma włączoną automatyczną aktualizację, a dla marketplace innych niż oficjalne jest ona wyłączona. Mod sprawdza więc sam:

- **Kiedy:** raz dziennie, gdy startuje sesja interaktywna; nigdy nie wstrzymuje startu.
- **Jak:**
  1. `claude plugin list --json` mówi mu zainstalowaną wersję i czy pochodzi z marketplace. Kopia uruchomiona z folderu (`--plugin-dir`) nigdy nie jest aktualizowana.
  2. Jedno zapytanie czyta wersję w `plugin.json` repozytorium na GitHubie.
  3. Dopiero gdy ta jest wyższa, uruchamia `claude plugin update forge-agent-tree@<marketplace>`.
- **Potem:** powiadomienie mówi, że nowa wersja jest zainstalowana; `/reload-plugins` albo restart ją wczytuje. Jeśli aktualizacja zawiedzie, powiadomienie podaje polecenie do ręcznego uruchomienia, a ta wersja nie jest próbowana ponownie.
- **Wyłączenie:** opcja Automatyczna aktualizacja (strona opcji albo `/config`) albo ustawienie któregokolwiek z: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Prywatność:** co sprawdzenie wysyła i do kogo, jest w [PRIVACY.md](../PRIVACY.md).

Własną automatyczną aktualizację Claude Code można włączyć także dla tego marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Baza wiedzy

Claude Code wczytuje plik instrukcji projektu (`CLAUDE.md` i to, co importuje) do każdej sesji i każdego agenta, którego uruchamia. Mod przynosi cztery skille, które utrzymują ten plik małym i aktualnym:

- **`forge-kb-init`** zakłada mały rdzeń (`AGENTS.md`) z mapą plików tematów, które zadanie czyta tylko wtedy, gdy ich potrzebuje, zasadami i regułą nauki. Zadaje kilka pytań, proponuje pliki i zapisuje je dopiero po twoim zatwierdzeniu. Nigdy nie nadpisuje.
- **`forge-kb-check`** sprawdza rozmiar, powtórzenia, przestarzały tekst, sprzeczności i martwe odwołania i mówi, czy zostawić, uporządkować, czy podzielić. Tylko czyta.
- **`forge-kb-learn`** zachowuje to, czego nauczyła sesja, według ścisłej miary i z dowodami. Zapisuje sam i odnotowuje to w logu, albo najpierw proponuje, jak mówią zasady projektu.
- **`forge-kb-optimize`** dzieli rdzeń tam, gdzie się opłaca: najpierw szacuje, z własnych niedawnych zadań projektu, co opuszcza rdzeń wobec tego, co zadania by czytały z powrotem, i przenosi tekst słowo w słowo tylko tam, gdzie bilans się opłaca. Dzieli też pliki tematów, które przekraczają swój limit rozmiaru, na jednym poziomie i według sekcji, porządkuje to, co znalazł przegląd, a na żądanie przechodzi przez każdy wiersz. Zapisuje dopiero po twoim zatwierdzeniu, z kopią zapasową.

Naciśnij `t`, potem `Baza wiedzy`. Strona pokazuje, co wczytuje każda sesja, ocenę ostatniego przeglądu i co zmieniło się od tego czasu, z przyciskiem dla każdego skilla oraz trybem nauki i limitami rozmiaru z zasad. Dopóki baza wiedzy nie jest założona, blok `Pierwsze kroki` w jej miejscu numeruje kroki i zaznacza ten do wykonania. Uruchomienie to zwykła tura twojej sesji i kosztuje tokeny. Nic nie rusza samo, chyba że włączysz jedną z dwóch opcji.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Film: baza wiedzy, 1 minuta 19 sekund"></a></p>

**Baza wiedzy** (1:19). Init pyta i proponuje, przegląd wydaje ocenę, praca ją uzupełnia, a optymalizator planuje podział.

Wszystko o niej, od pierwszej konfiguracji do ocen, jest w [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pl.md).

## Dieta tokenowa

Każde zapytanie niesie narzędzia sesji, listę narzędzi, które może wczytać na żądanie, instrukcje serwerów MCP i listę skilli, niezależnie od tego, czy praca ich używa. Dieta tokenowa mierzy, z własnych sesji projektu na twoim komputerze, co każde zapytanie niesie, a projekt nigdy tego nie używa, w tokenach na zapytanie i jako koszt tygodnia.

- **Narzędzia i serwery MCP**, których nie użyła żadna sesja w co najmniej 10 sesjach w ciągu dwóch tygodni, są proponowane: `► pomiń` usuwa jedno z sesji tego projektu, `✕ zachowaj` kończy propozycję, `↺ przywróć` je przywraca. Trwająca rozmowa zachowuje swoje narzędzia do następnego kompaktowania, więc jej cache się utrzymuje.
- **Znak pętli:** `↻3` obok agenta, gdy ten sam błąd wrócił trzy razy w jego ostatnich wywołaniach. Tylko obserwuje.
- **Bez wywołania modelu, bez tokenów, bez zapisanego pliku.** Powierzchnia robocza, twoje własne narzędzia i sieć nigdy nie są proponowane.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Film: Dieta tokenowa, 1 minuta 34 sekundy"></a></p>

**Dieta tokenowa** (1:34). Co niesie każde zapytanie, a czego projekt nigdy nie używa: pomijane jednym naciśnięciem i równie łatwo przywracane.

Naciśnij `t`, potem `Dieta tokenowa`. Wszystko o niej jest w [TOKEN_DIET.md](TOKEN_DIET.pl.md).

## Kompaktowanie przy progu

Każde zapytanie czyta całą rozmowę z cache promptów. W oknie 1M rozmowa może urosnąć do setek tysięcy tokenów, zanim Claude Code sam ją skompaktuje (blisko limitu okna albo po mniej więcej godzinie bezczynności), a każde zapytanie płaci za całość. Kompaktowanie zostawia zamiast niej podsumowanie, więc zapytania po nim niosą mniej.

- **Domyślnie samo:** na końcu tury, gdy kontekst osiągnął próg (domyślnie 50%), mod sam uruchamia `/compact`, bez dźwięku i toastu; log to odnotowuje.
- **Podpowiedź, po wyłączeniu przełącznika:** z wyłączonym `Samo` zamiast tego `▾` w nagłówku pulsuje, strona kontekstu mówi, ile kompaktowanie teraz oszczędza na zapytaniu, a dźwięk i toast przychodzą raz. Decydujesz ty: wiersz `Kontekst` na stronie kompaktuje po potwierdzeniu.
- **Tylko tam, gdzie się opłaca:** nigdy, zanim kontekst urośnie o 200k tokenów ponad ostatnią podstawę (to, co zapytanie niosło zaraz po ostatnim kompaktowaniu), nigdy powyżej 90% (pierwsze jest własne kompaktowanie Claude Code), nie wtedy, gdy pracuje subagent lub przebieg workflow, i nie w ciągu 10 minut od ostatniego kompaktowania. W oknie 200k prawie nigdy się to nie zdarza i tam wystarcza własne kompaktowanie Claude Code.
- **Globalnie albo ta sesja:** ustawienia to własne ustawienia tej sesji (domyślnie) albo opcje globalne (`/config`). Sesja startuje z obydwoma jednakowymi i zachowuje je po `/resume`. Zmiana zrobiona na stronie zostaje w tej sesji; aby zmienić je dla nowych sesji, najpierw wybierz `Globalne` albo ustaw je w `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Film: strona kontekstu, 1 minuta 4 sekundy"></a></p>

**Strona kontekstu** (1:04). Gdzie stoi rozmowa, kompaktowanie przy progu na końcu tury albo tylko podpowiedź.

Kompaktowanie kosztuje wywołanie podsumowania, a szczegóły przepadają: Claude może ponownie czytać pliki. Naciśnij `t`, potem `Kontekst`. Wszystko o nim jest w [CONTEXT.md](CONTEXT.pl.md); jak wyceniliśmy je na prawdziwych transkryptach, w [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pl.md#kompaktowanie-przy-progu).

## Optymalizacja tokenów

Pracujemy nad sposobami, by zużywać mniej tokenów bez pogarszania odpowiedzi.

- **Optymalizacja bazy wiedzy** utrzymuje małe to, co wczytuje każda sesja: rdzeń i pliki tematów czytane tylko wtedy, gdy zadanie ich potrzebuje. Konfiguracja, przegląd, nauka i optymalizator przychodzą z modem (zobacz [Baza wiedzy](#baza-wiedzy)); metoda działa też ręcznie.
- **Dieta tokenowa** mierzy, co każde zapytanie niesie, a projekt nigdy tego nie używa, i pomija nieużywane narzędzia po naciśnięciu (zobacz [Dieta tokenowa](#dieta-tokenowa)).
- **Kompaktowanie przy progu** kompaktuje rozmowę, gdy tylko kompaktowanie się opłaca (domyślnie włączone), albo, po wyłączeniu tego przełącznika, mówi, kiedy się opłaca (zobacz [Kompaktowanie przy progu](#kompaktowanie-przy-progu)).
- **Wskazówki delegowania** są wciąż na etapie badań. Gdy zadanie da się podzielić, model przekazywałby jego części subagentom, każdy na modelu i poziomie effort pasującym do tej części.

Dokumentujemy to otwarcie: metoda, pomiary, koszty i błędy są w [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pl.md).

## Rozwój

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Pliki:
- `hooks/register.tsx`: hooki.
- `hooks/model.ts`: zmiany stanu jako czyste funkcje.
- `hooks/layout.ts`: panel jako wiersze dopasowane do jego kolumn i wierszy.
- `hooks/format.ts`: nazwy, liczby i szerokości; czasy w języku panelu.
- `hooks/words.ts` i `hooks/langs-*.ts`: słowa panelu w każdym z jego 24 języków.
- `hooks/update.ts`: codzienne sprawdzanie aktualizacji, jako czyste decyzje.
- `hooks/kb/`: decyzje bazy wiedzy jako czyste funkcje, wspólne dla skryptów skilli i panelu.
- `scripts/`: wejście Node skilli (Node 22.18 lub nowszy); tylko czyta i zapisuje pliki.
- `skills/forge-kb-*/`: skille bazy wiedzy.
- `types/index.d.ts`: kontrakt `$.state`.

## Słowa kluczowe

Agent Tree // Forge, forge-agent-tree, Forge, Claude Code plugin, Claude Code mod,
Claude Code mods API, Claude Code marketplace, TypeScript, Claude Code agent monitor,
Claude Code usage monitor, Claude Code real-time dashboard, Claude Code subagent visualization,
Claude Code token usage tracker, Claude Code cost tracker, Claude Code context window monitor,
Claude Code agent observability, Claude Code terminal dashboard, Claude Code rate limit monitor,
Claude Code agent management, Claude Code HUD, AI coding assistant, AI agent monitoring,
AI agent observability, multi-agent workflows, real-time agent tree, interactive subagent control,
Claude Code workflow visualization, Claude Code model switching, Claude Code effort control,
Claude Code advisor monitoring, Claude Code agent messaging, Claude Code usage limits,
Claude Code 5-hour and 7-day limits, LLM token usage tracking, LLM cost estimation,
context window visualization, terminal UI, TUI, cross-platform developer tools, Windows, macOS,
Linux, multilingual interface, desktop notifications,
CLAUDE.md, AGENTS.md, Claude Code knowledge base, project instructions, Claude Code skills,
context engineering, token optimization, Claude Code compact.

---

## Wesprzyj projekt

**Agent Tree // Forge** jest rozwijany i utrzymywany niezależnie i udostępniany bezpłatnie.

Jeśli ten plugin oszczędza ci czas na programowaniu, pomaga twojej firmie albo ułatwia codzienną pracę, rozważ dodanie repozytorium do ulubionych ⭐ na GitHubie.

- ⭐ [Dodaj repozytorium do ulubionych](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Podziel się opinią i doświadczeniami
- 🐛 [Zgłaszaj błędy i proponuj ulepszenia](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Poleć plugin innym programistom
- ☕ Rozważ sponsorowanie jego dalszego rozwoju

Nawet zwykła gwiazdka na GitHubie to ważny sposób, by podziękować.

**Open source jest darmowy w użyciu, ale nie jest darmowy w tworzeniu i utrzymaniu.**

---

## Licencja

Apache-2.0
