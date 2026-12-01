# Token-Diät

> **Neu in 0.2.0.** Eine Seite im Panel, die misst, was jede Anfrage eines Projekts mitträgt, ohne es zu nutzen, die anbietet, die Tools wegzulassen, die das Projekt nie nutzt, und die einen Agenten markiert, der immer wieder in denselben Fehler läuft. Sie liest nur Dateien auf deinem Rechner, ruft kein Modell auf und kostet keine Tokens. Sie ändert nur etwas, wenn du auf ihrer Seite eine Schaltfläche drückst. Was noch nicht gebaut ist, steht unter [Was noch fehlt](#was-noch-fehlt).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: die Token-Diät, 1 Minute 34 Sekunden"></a><br>Ein Video von 1:34, mit englischem Kommentar.</p>

Jede Anfrage, die Claude Code sendet, trägt mehr als deine Unterhaltung: die Beschreibungen seiner Tools, die Liste der Tools, die es bei Bedarf laden kann, die Anweisungen der MCP-Server, die Liste der Skills. Das meiste davon ist da, falls es gebraucht wird. In einem bestimmten Projekt wird vieles davon nie gebraucht.

Die Token-Diät schaut, was die Sitzungen eines Projekts tatsächlich genutzt haben, vergleicht es mit dem, was jede Anfrage mitträgt, und zeigt den Unterschied, in Tokens pro Anfrage und als Kosten pro Woche. Wo die Belege stark sind, bietet sie an, ein Tool oder einen MCP-Server aus den Sitzungen dieses Projekts wegzulassen.

Wie wir gemessen haben und welche anderen Wege, Tokens zu sparen, wir ausprobiert haben, steht in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.de.md#token-diät).

## Inhalt

- [Wohin die Tokens gehen](#wohin-die-tokens-gehen)
- [Erste Schritte](#erste-schritte)
- [Tools](#tools)
  - [Die Messung](#die-messung)
  - [Wann ein Tool vorgeschlagen wird](#wann-ein-tool-vorgeschlagen-wird)
  - [Weglassen, behalten, zurückholen](#weglassen-behalten-zurückholen)
  - [Wenn ein weggelassenes Tool doch gebraucht wird](#wenn-ein-weggelassenes-tool-doch-gebraucht-wird)
- [Das Schleifenzeichen](#das-schleifenzeichen)
- [Die Einstellungen](#die-einstellungen)
- [Vorteile und Nachteile](#vorteile-und-nachteile)
- [Die Seite im Panel](#die-seite-im-panel)
- [Belege für Regeln](#belege-für-regeln)
- [Sicherheit](#sicherheit)
- [Kosten und Daten](#kosten-und-daten)
- [Ein Beispiel](#ein-beispiel)
- [Was noch fehlt](#was-noch-fehlt)

## Wohin die Tokens gehen

- **Jede Anfrage trägt die Tools der Sitzung mit.** Die Beschreibung eines eingebauten Tools oder, bei einem Tool, das bei Bedarf geladen wird, eine Zeile in der Liste solcher Tools; ebenso für die Tools jedes MCP-Servers; dazu die Anweisungen der MCP-Server, die Liste der Skills und die Beschreibungen der eigenen Agenten.
- **Der Prompt-Cache macht das günstig, nicht kostenlos.** Nach der ersten Anfrage einer Sitzung werden diese Teile zu einem Bruchteil des Eingabepreises aus dem Cache gelesen. Sie werden aber bei jeder Anfrage bezahlt und jedes Mal neu in den Cache geschrieben, wenn eine Sitzung oder ein Agent startet oder der Cache abläuft. Jeder Subagent trägt seine eigene Kopie.
- **Das Panel fasst die Tools einer laufenden Unterhaltung nie an.** Die Tools mitten in einer Unterhaltung zu ändern würde ihren Cache brechen, was mehr kostet, als es spart. Ein weggelassenes Tool entfällt ab der nächsten Sitzung oder ab der nächsten Komprimierung der Unterhaltung, wenn der Cache ohnehin neu aufgebaut wird.
- **Eine zweite, kleinere Quelle ist eine festgefahrene Runde:** ein Agent, der immer wieder denselben fehlschlagenden Befehl ausführt. Das Panel markiert sie, damit du eingreifen kannst. Von selbst unternimmt es nichts dagegen.

## Erste Schritte

1. Öffne die Optimierungsseite des Panels mit `t`. Ihre Zeile **Token-Diät** zeigt den ungenutzten Teil, zum Beispiel `~2.4k ungenutzt pro Anfrage ▸`.
2. Drücke die Zeile, um ihre Seite zu öffnen. Sie misst beim Öffnen erneut; die erste Messung dauert einige Sekunden.
3. Das ist alles. Die Seite misst einmal am Tag von selbst, kurz nach einem interaktiven Start, und sagt, wenn etwas einen Blick wert ist: ein gelbes `▲ 2 neue` in der Zeile und ein `▲` neben `t` im Baum.

Ein neues Projekt zeigt `noch zu wenige Sitzungen: 1 von 3`, bis drei interaktive Sitzungen aufgezeichnet sind, und schlägt nichts vor, bis die Belege unten vorliegen.

## Tools

### Die Messung

- **Was die Sitzung lädt**, stammt von Claude Code selbst: die Tool-Liste der Sitzung und ihre Kontextaufschlüsselung, beide lokal gelesen, ohne Anfrage an die API.
- **Was das Projekt genutzt hat**, stammt aus den eigenen Verläufen (Transcripts) von Claude Code für dieses Projekt auf diesem Rechner: welche Tools liefen, in der Hauptunterhaltung und in jedem Subagenten, welche Skills gestartet wurden, welche Agententypen.
- **Ungenutzt** ist, was die Sitzung lädt und keine der neuesten 30 interaktiven Sitzungen genutzt hat. Die Seite zeigt es nach Gruppen, die Tools und die MCP-Server einzeln, die schwersten zuerst:
  - **eingebaute Tools** und **MCP-Server** (ein Server zählt nur, wenn keines seiner Tools lief): diese können weggelassen werden;
  - **MCP-Anweisungen**, **Skills** und **Agententypen**: vorerst nur gemessen.
- **Die Kosten pro Woche** sind der ungenutzte Teil mal die Anfragen der Hauptunterhaltung der letzten sieben Tage, zum Lesepreis des Caches, plus ein Cache-Schreibvorgang pro Sitzung. Es zählt nur die Hauptunterhaltung, also ist es eine Untergrenze, und die Seite sagt das (`≥ $1.20 pro Woche · Schätzung`).
- Eine Größe, die Claude Code nicht aufschlüsselt, wird aus dem Namen des Tools geschätzt und mit `~` markiert.

### Wann ein Tool vorgeschlagen wird

Ein Tool wird nur bei starken Belegen zum Weglassen vorgeschlagen:

- **seit seiner letzten Nutzung kamen mindestens 10 interaktive Sitzungen über mindestens 14 Tage** ohne es aus;
- ein Tool, das selten, aber schmerzlich zu vermissen ist, verlangt das Dreifache (`NotebookEdit`: 30 Sitzungen über 42 Tage);
- ein MCP-Server wird ganz vorgeschlagen, und nur, wenn keines seiner Tools lief.

Die Seite führt für 60 Tage eine kleine Aufzeichnung jeder gelesenen Sitzung und des letzten Nutzungstags jedes Tools. So können die Belege mehr Tage umfassen als die 30 Sitzungen, die sie misst, und kein Transcript wird zweimal gelesen. Bei einer frischen Installation kommt der erste Vorschlag, wenn sich 14 Tage Verlauf gesammelt haben.

**Nie vorgeschlagen**, egal welche Belege: die Arbeitsfläche (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), deine eigenen Tools (`AskUserQuestion`, der Plan-Modus, die Aufgabenliste, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) und das Web (`WebFetch`, `WebSearch`). Ein Tool, das hier fehlt, würde eine Sitzung sofort schlechter machen.

### Weglassen, behalten, zurückholen

Unter jedem Vorschlag:

- **`► weglassen`** nimmt das Tool, oder jedes Tool des MCP-Servers, aus den Sitzungen dieses Projekts. Es wird für das Projekt im eigenen Speicher des Panels festgehalten; es wird keine Datei geschrieben, nichts in git ändert sich.
- **`✕ behalten`** behält es, und die Seite schlägt es nie wieder vor. Sein `► weglassen` bleibt, falls du es dir anders überlegst.
- **`► alle weglassen`**, neben dem Namen einer Gruppe, lässt alle Vorschläge der Gruppe auf einmal weg.

Was weggelassen ist, steht unter **Weggelassen**, mit dem, was es pro Anfrage spart, und einem **`↺ zurückholen`** darunter; **`↺ alle zurückholen`** neben dieser Überschrift holt alle zurück. Zurückgeholt, kehrt ein Tool zurück und wird von da an behalten.

**Wann es wirkt:** die Tool-Liste der Sitzung ändert sich sofort, ein Schalter auf der Seite ebenso. Eine laufende Unterhaltung behält die Tools, die sie schon deklariert hat, bis zu ihrer nächsten Komprimierung, damit ihr Cache hält; ein Tool, das sie nur aufgelistet hatte, verschwindet mit einem kurzen Hinweis an das Modell aus der Liste. Eine neue Sitzung startet ohne sie.

### Wenn ein weggelassenes Tool doch gebraucht wird

Die Sitzung bietet es nicht mehr an, und ein Aufruf wird mit einer Begründung abgelehnt. Öffne die Seite und drücke `↺ zurückholen`: die nächste Sitzung hat es wieder. Wer **Tools weglassen** oder die ganze Token-Diät ausschaltet, holt alle Tools auf einmal zurück. Ebenso, wenn man den Mod ausschaltet oder entfernt: was er weggelassen hat, gilt nur, solange er läuft.

## Das Schleifenzeichen

- **Was es zählt:** die letzten 40 Tool-Aufrufe jedes Agenten, auch der Hauptunterhaltung. Ein Fehler ist ein Aufruf, der mit einem Fehler endete, erkannt an seiner ersten aussagekräftigen Zeile, wobei Pfade, Zahlen und Adressen maskiert werden, damit derselbe Fehler wiedererkannt wird.
- **Was kein Fehler ist:** eine Erlaubnis, die du verweigert hast, ein Abbruch (Esc) und eine Suche ohne Treffer (`grep`, `rg`, `findstr`, `diff`, `test` ohne Ausgabe).
- **`↻3`**, gelb, neben dem Namen eines Agenten: derselbe Fehler kam in seinen letzten Aufrufen dreimal wieder. Die Zeile unter dem Namen sagt es in Worten: `gleicher Fehler 3×`.
- **`scheint festzustecken`**: eine strengere Lesart, wenn das Fenster lang ist, viele Dateien immer wieder bearbeitet werden, Fehler häufig sind und ein guter Teil von ihnen sich wiederholt.
- Das Zeichen der Hauptunterhaltung beginnt bei deinem nächsten Prompt von vorn.
- **Es beobachtet nur.** Es stoppt nie eine Runde oder einen Agenten und sendet keine Nachricht. Es ist ein Zeichen für dich, das Transcript des Agenten anzusehen und einzugreifen.

## Die Einstellungen

Alle drei sind standardmäßig an, und alle drei stehen oben auf der Seite der Token-Diät und in `/config`.

| Einstellung | Standard | Was sie tut |
|---|---|---|
| Token-Diät (`tokenDiet`) | an | Die ganze Seite: die Messung, die Vorschläge, das Schleifenzeichen. Aus: nichts wird gelesen oder gemessen. |
| Schleifenzeichen (`dietLoops`) | an | Das `↻` neben einem Agenten. |
| Tools weglassen (`dietTools`) | an | Die Vorschläge und ihre Schaltflächen und was weggelassen ist. Aus: nichts wird vorgeschlagen oder weggelassen, und was weggelassen war, kommt zurück. |

- **Schalte das Schleifenzeichen aus**, wenn deine Arbeit absichtlich einen fehlschlagenden Befehl wiederholt, etwa eine lange Debugging-Sitzung, die immer wieder denselben Test ausführt.
- **Schalte Tools weglassen aus**, wenn deine Organisation die Tools der Sitzung verwaltet oder du sie lieber gar nicht ändern möchtest. Die Messung bleibt.
- **Schalte die Token-Diät aus**, wenn du nicht willst, dass das Panel deine Transcripts überhaupt liest.

## Vorteile und Nachteile

| Was du gewinnst | Was es kosten kann |
|---|---|
| Weniger Tokens bei jeder Anfrage und in jedem Subagenten, für Tools, die ein Projekt nie nutzt | Ein weggelassenes Tool, das eine spätere Aufgabe genutzt hätte: die Sitzung lehnt seinen Aufruf ab, bis du es zurückholst |
| Eine Zahl für das, was die Sitzung mitträgt, nach Gruppen, aus deiner eigenen Arbeit | Die Transcripts werden auf deinem Rechner gelesen (Namen und Zahlen werden behalten, nie der Text der Arbeit) |
| Ein Zeichen, wenn ein Agent immer wieder gegen dieselbe Wand läuft | Ein Zeichen, wo du einen Fehler absichtlich wiederholst (ausschalten) |
| Kein Modellaufruf, keine Tokens, nichts ohne einen Druck geändert | Ein erster Vorschlag erst nach zwei Wochen Verlauf |

## Die Seite im Panel

<p align="center"><img src="hud-diet.gif" width="440" alt="Die Token-Diät im Forge HUD: vier neue Vorschläge auf der Optimierungsseite, dann ihre Seite; ein Server und ein Tool werden weggelassen, und das Tool wird zurückgeholt"></p>

- **Die Zeile der Optimierungsseite:** `Token-Diät   ~2.4k ungenutzt pro Anfrage ▸`; während sie misst, ein Spinner; `▲ 2 neue` in Gelb für Vorschläge, die du noch nicht gesehen hast, und ihr `▸` pulsiert, wenn sonst nichts auf der Seite es tut.
- **Die Seite der Token-Diät**, von oben:
  - die drei Schalter, je mit einer Zeile dazu;
  - **Tools:** `Hier ungenutzt` in Tokens pro Anfrage, die Schätzung pro Woche, die Gruppen mit den Tools und Servern einzeln, jeder Vorschlag mit `► weglassen   ✕ behalten`, ein behaltener mit `behalten`, und `► alle weglassen` neben einer Gruppe mit Vorschlägen;
  - **Weggelassen**, mit `↺ alle zurückholen` daneben und `↺ zurückholen` darunter;
  - **Messbasis:** die Sitzungen und die Tage, auf denen sie beruht, und wann gemessen wurde;
  - ein Hinweis.
- **Im Baum:** `↻n` neben einem Agenten und ein `▲` neben `t`, solange neue Vorschläge warten.
- **`h` auf der Seite** öffnet ihre Hilfe, die jede Zeile, jedes Zeichen und jede Schaltfläche erklärt.

## Belege für Regeln

Das Lernen der Wissensbasis kann nun einer Regel zu einem Befehl oder zur Umgebung einen **Detektor** geben, und die Prüfung der Wissensbasis zählt, wie oft solche Regeln in deinen Sitzungen vorkamen, galten oder widerlegt wurden. Eine Regel, der die Sitzungen zuletzt widersprachen, wird auf der Seite der Wissensbasis mit `▲` markiert. Das gehört zu den Werkzeugen der Wissensbasis: siehe [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.de.md#belege-für-regeln).

## Sicherheit

Was die Token-Diät nie tut:

- **ein Modell aufrufen** oder ein Token ausgeben;
- **etwas ohne einen Druck ändern:** sie lässt nie von selbst ein Tool weg;
- **die Tools einer laufenden Unterhaltung anfassen**, was ihren Cache brechen würde;
- **eine Datei für die Tools schreiben**, deine eigenen Berechtigungsregeln oder git anfassen;
- **eine Runde oder einen Agenten stoppen** oder einem eine Nachricht senden;
- **die Arbeitsfläche, deine eigenen Tools oder das Web weglassen.**

## Kosten und Daten

- **Sie ist kostenlos.** Sie ruft kein Modell auf.
- **Was sie liest:** die Transcripts von Claude Code für das Projekt, in dem du bist, unter `~/.claude/projects/` (oder `CLAUDE_CONFIG_DIR`), jeweils nur den neuen Teil seit dem letzten Lesen; die Tool-Liste der Sitzung und die Kontextaufschlüsselung, beide lokal.
- **Was sie behält,** im eigenen Speicher des Panels auf diesem Rechner (`~/.claude/plugins/store/`): für jede der neuesten 30 Sitzungen die Namen der genutzten Tools, Skills und Agententypen und ihre Anfragen pro Tag; die Aufzeichnung der letzten 60 Tage (der Tag jeder Sitzung, der letzte Nutzungstag jedes Tools); die letzte Messung; was du weggelassen, behalten und gesehen hast. Nie den Text deiner Arbeit.
- **Nichts verlässt deinen Rechner.**
- **Zum Entfernen:** schalte die Token-Diät aus; was sie behält, wird mit dem Speicher des Mods entfernt.

## Ein Beispiel

Auf dem Rechner, auf dem sie gebaut wurde, maß ein Projekt bei seinem ersten Live-Lauf:

- ungenutzt, pro Anfrage: **~15.6k Tokens**: 21 eingebaute Tools (~3.6k), 15 MCP-Server (~2.1k), die Anweisungen von 5 MCP-Servern (~2.2k), 46 Skills (~7.7k);
- Kosten pro Woche, zum Lesepreis des Caches, allein für die Hauptunterhaltung: **mindestens $13**;
- die Messung las 362 MB an Transcripts in etwa zwei Sekunden.

Das sind die Zahlen eines Rechners, als Beispiel gegeben: deine hängen von den Tools, MCP-Servern und Skills ab, die du installiert hast, und davon, wie du arbeitest. Die Messungen hinter der Token-Diät stehen in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.de.md#token-diät).

## Was noch fehlt

- **Skills, MCP-Anweisungen oder Agententypen weglassen:** nur gemessen.
- **Ein Ton oder eine Benachrichtigung für das Schleifenzeichen** und eine fertige Nachricht an einen festgefahrenen Agenten: das Nachspielen unserer eigenen Sitzungen fand zu wenige festgefahrene Runden, um sie zu rechtfertigen, daher wurde nur das Zeichen gebaut.
- **Aus Fehlern gelernte Umgebungsfakten** (zum Beispiel ein fehlendes Programm und die Form, die funktioniert): geplant, aber in unseren eigenen Sitzungen vorerst zu selten, um dafür zu bauen.
- **Ein automatischer Modus**, der ein Tool ohne einen Druck weglässt: nicht geplant.
