# Kontext

> **Neu in 0.2.0.** Die Seite des Kontexts im Panel: der Kontext der Unterhaltung auf einen Blick, eine Komprimierung auf einen Druck und, sobald der Kontext so weit gewachsen ist, dass sich Komprimieren lohnt, die Komprimierung selbst, oder, mit einem Schalter, nur ein Hinweis. Sie liest, was Claude Code über die Sitzung meldet. Seit 0.2.1 ist ihr automatischer Modus standardmäßig an: er führt `/compact` aus, einen Zusammenfassungsaufruf, der Tokens kostet. Ausgeschaltet führt die Seite nichts aus, was Tokens kostet, außer du bestätigst eine Komprimierung.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: die Seite des Kontexts, 1 Minute 4 Sekunden"></a><br>Ein Video von 1:04, mit englischem Kommentar.</p>

Jede Anfrage, die Claude Code sendet, trägt die ganze Unterhaltung mit. Der Prompt-Cache macht jeden Token günstig, aber die Unterhaltung wird bei jeder Anfrage erneut gelesen, sodass eine lange mit jeder Runde mehr kostet. Eine Komprimierung ersetzt die Unterhaltung durch eine Zusammenfassung, und jede Anfrage danach trägt weniger mit. Claude Code komprimiert selbst nur nahe am Limit des Kontextfensters oder nach etwa einer Stunde Leerlauf. Bei einem 1M-Fenster bleibt so eine lange Strecke, auf der jede Anfrage für mehrere hunderttausend Tokens bezahlt.

Die Seite des Kontexts zeigt, wo die Unterhaltung steht, und sagt, wann eine Komprimierung mehr sparen würde, als sie kostet. Wie wir das an echten Transcripts bewertet haben, steht in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.de.md#komprimierung-ab-einer-schwelle).

## Inhalt

- [Was eine Komprimierung tut](#was-eine-komprimierung-tut)
- [Erste Schritte](#erste-schritte)
- [Wie sie funktioniert](#wie-sie-funktioniert)
  - [Die Schwelle und die Basis](#die-schwelle-und-die-basis)
  - [Wann das Panel wartet](#wann-das-panel-wartet)
  - [Der Hinweis](#der-hinweis)
  - [Von selbst](#von-selbst)
- [Die Einstellungen](#die-einstellungen)
  - [Global oder diese Sitzung](#global-oder-diese-sitzung)
- [Was du gewinnst, und wann](#was-du-gewinnst-und-wann)
- [Die Seite im Panel](#die-seite-im-panel)
- [Risiken](#risiken)
- [Was sie nicht tut](#was-sie-nicht-tut)
- [Kosten und Daten](#kosten-und-daten)

## Was eine Komprimierung tut

- **Jede Anfrage liest die ganze Unterhaltung** aus dem Prompt-Cache. Bei Claude Opus 5.5 kostet ein Cache-Lesen $0.20 je Million Tokens, eine Unterhaltung von 450k Tokens kostet also etwa $0.09 pro Anfrage allein fürs Lesen, vor jeder Arbeit.
- **`/compact` sendet die Unterhaltung einmal an das Modell und bittet um eine Zusammenfassung.** Die Unterhaltung geht von der Zusammenfassung aus weiter. In unserer Live-Prüfung wurden aus 452 567 Tokens 17 005, in 48 Sekunden, für etwa $0.41.
- **Was eine Anfrage direkt danach mitträgt, ist die Basis:** die Tools, die Anweisungen und die Zusammenfassung. In unseren Transcripts waren es 67–139k Tokens.
- **Eine Komprimierung hat ihren Preis:** den Zusammenfassungsaufruf, die neue Basis, die in den Cache geschrieben wird, eine Wartezeit (83 Sekunden im Median unserer Transcripts) und Details, die verloren gehen, sodass Claude womöglich Dateien erneut liest.
- **Claude Code komprimiert selbst** nahe am Limit des Fensters (bei 93–97% in unseren Transcripts) und nach etwa einer Stunde Leerlauf, kurz bevor der Cache abläuft.

## Erste Schritte

Drücke `t` im Panel, dann `Kontext`. Es gibt nichts einzurichten: standardmäßig komprimiert das Panel bei 50% von selbst, mit den eigenen Einstellungen dieser Sitzung.

1. Die erste Zeile der Seite, `Kontext`, zeigt den Anteil und die Tokens. Drücke sie, um jetzt zu komprimieren: ein Panel bittet dich um Bestätigung (`► jetzt komprimieren`).
2. An der Schwelle führt das Panel `/compact` am Ende der Runde aus; das Log vermerkt es.
3. Um selbst zu entscheiden, schalte `Selbst` aus: stattdessen kommt ein Hinweis (ein Toast, ein fallendes Glockenspiel, das pulsierende `▾` der Kopfzeile), und du öffnest die Seite und entscheidest.

Das `▾` vor dem Kontextanteil in der Kopfzeile öffnet dieselbe Bestätigung aus dem Baum.

## Wie sie funktioniert

### Die Schwelle und die Basis

Am Ende jeder Hauptrunde liest das Panel den Kontext, den Claude Code für diese Runde gemessen hat, und vergleicht ihn mit einem Punkt:

- **Der Punkt** ist der größere von zweien: der Anteil der Schwelle am Fenster (standardmäßig 50%) und die letzte Basis plus 200k Tokens.
- **Nie über 90%:** dort kommt die eigene Komprimierung von Claude Code zuerst, also überlässt das Panel ihr den Vortritt.

Drei Beispiele, mit einer Basis von 78k Tokens:

| Fenster | Schwelle | Der Punkt |
|---|---|---|
| 1M | 50% | 500k Tokens (die Schwelle) |
| 1M | 20% | 278k Tokens (die Basis + 200k) |
| 200k | beliebig | keiner: die Basis + 200k liegt über 90%, also genügt die eigene Komprimierung von Claude Code |

**Die Basis** ist die erste gemessene Anfrage nach einer Komprimierung. Bis eine Komprimierung zu sehen ist, ist sie die erste Messung der Sitzung, höchstens 100k Tokens (eine fortgesetzte oder neu geladene Sitzung misst zuerst die ganze Unterhaltung). Zwischen einer Komprimierung und der nächsten Anfrage gibt es noch keine: die Seite sagt `wird bei der nächsten Anfrage gemessen`.

### Wann das Panel wartet

Das Panel entscheidet nur am Ende einer Runde, und nur, wenn all das zutrifft:

- der Kontext ist gemessen, nicht die Schätzung mit `~`, die Claude Code vor einer Antwort gibt;
- kein Subagent und kein Workflow-Lauf ist bei der Arbeit: sein Ergebnis käme in eine schon zusammengefasste Unterhaltung;
- keine Komprimierung wartet oder läuft;
- die letzte Komprimierung liegt mindestens 10 Minuten zurück.

Das Einschalten von `Selbst` startet also nichts von sich aus: das Ende der nächsten Antwort entscheidet. Sobald der Kontext über dem Punkt ist, sagt die Zeile `Nächste` der Seite, was kommt: `am Rundenende: Komprimierung`, `am Rundenende: Hinweis` oder `erreicht`, wenn der Hinweis schon kam.

### Der Hinweis

Mit ausgeschaltetem `Selbst` sagt das Panel einmal je Zyklus, also bis zur nächsten Komprimierung,, dass sich Komprimieren lohnt:

- **ein Toast:** `Kontext 52%: Komprimieren spart jetzt ~$0.08 pro Anfrage · ▾ in der Kopfzeile`;
- **ein fallendes Glockenspiel** (`Komprimierung` auf der Tonseite);
- **das `▾` der Kopfzeile** vor dem Kontextanteil pulsiert, bis zu einer Komprimierung;
- **die Seite des Kontexts** zeigt den Anteil der Zeile `Kontext` gelb mit `▲`, und darunter `▲ Komprimieren lohnt sich: ~$0.08 weniger pro Anfrage`; die Zeile `Kontext` der Optimierungsseite und `t` in der Tastenzeile zeigen ebenfalls ein `▲`.

Die Ersparnis sind die Tokens über der Basis zum Lesepreis des Caches des Modells. Sie ist eine Schätzung, vor dem, was die Komprimierung verliert.

### Von selbst

Mit eingeschaltetem `Selbst` (dem Standard) führt das Panel am Punkt `/compact` am Ende der Runde selbst aus, als hättest du es getippt. Kein Toast und kein Ton kommen; das Log vermerkt es (`komprimiert (selbst · 45%)`). Läuft der Befehl nicht, sagt ein Toast, warum.

## Die Einstellungen

Auf der Seite des Kontexts, unter ihrem Zustand:

| Einstellung | Standard | |
|---|---|---|
| `Schwelle` | 50% | Der Anteil des Fensters, ab dem sich Komprimieren lohnt: 20% bis 90% in Schritten von 5, oder aus. |
| `Selbst` | an | Am Punkt führt das Panel `/compact` am Ende der Runde selbst aus, statt des Hinweises. Es kostet einen Zusammenfassungsaufruf. |
| `Ton` | an | Das Glockenspiel des Hinweises, einmal je Zyklus. Die Tonseite schaltet es auch (`Komprimierung`). |
| `Toast` | an | Der Toast des Hinweises, einmal je Zyklus. |

Mit ausgeschalteter Schwelle warten die anderen drei: sie sind gedimmt und behalten ihre Werte. Mit eingeschaltetem `Selbst` warten der Ton und der Toast. In `/config` heißen die Optionen `compactAt`, `compactAuto`, `soundCompact` und `compactToast`.

### Global oder diese Sitzung

Die Zeile darüber, `Einstellungen  ○ Global  ● Diese Sitzung`, wählt, welche Einstellungen in dieser Sitzung gelten:

- **Global:** die Optionen oben, in jeder Sitzung gleich, wie `/config` sie speichert. Eine Änderung hier geht in `/config`.
- **Diese Sitzung:** die eigenen der Sitzung, getrennt von `/config`. Sie gelten standardmäßig (seit 0.2.1), also bleibt eine Änderung hier in dieser Sitzung.
- **Eine Sitzung startet mit beiden gleich**, übernommen aus den globalen Optionen, wie sie dann stehen, wobei ihre eigenen gelten, und behält sie in ihrer Aufzeichnung: ein `/resume` macht mit ihnen weiter. Eine Änderung in einer anderen Sitzung erreicht neue Sitzungen nur, wo sie in die globalen ging.

## Was du gewinnst, und wann

Ein Nachspielen unserer eigenen lokalen Transcripts bewertete die Regel, bevor sie gebaut wurde (die Methode und die Tabellen stehen in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.de.md#komprimierung-ab-einer-schwelle)):

- **Bei 50%** sparte sie 15.2% der Kosten der Hauptunterhaltungen in dem Repository, das wir gemessen haben, und fügte in 60 Tagen 18 Komprimierungen und 24 Minuten Wartezeit hinzu; über alle Projekte auf demselben Rechner 17.5%.
- **Bei 40%** sparte sie etwa fünf Prozentpunkte mehr, aber mit etwa anderthalbmal so vielen Komprimierungen und so viel Wartezeit (28 Komprimierungen statt 18). Unter 40% wächst die Ersparnis kaum noch.
- **Eine Komprimierung macht sich in einer langen Unterhaltung schnell bezahlt.** In unserer Live-Prüfung kostete eine Anfrage bei 452k Tokens etwa $0.09 fürs Lesen, eine bei der neuen Basis von 78k etwa $0.016. Die Komprimierung, etwa $0.41, hatte sich nach etwa sechs Anfragen bezahlt gemacht.

Am meisten lohnt sie sich in langen Unterhaltungen auf einem 1M-Fenster, die nach der Komprimierung weitergehen. Wenig oder nichts bringt sie in einer kurzen Unterhaltung, in einer Sitzung kurz vor ihrem Ende oder auf einem 200k-Fenster, wo die Schutzgrenze sie fernhält. Und sie kann mehr kosten, als sie spart, wo die Arbeit die gerade besprochenen Details braucht: ein langer Debugging-Faden, eine halb fertige Änderung über viele Dateien.

Die Zahlen des Nachspielens sind eine Obergrenze für das Geld: es sieht nicht die nach einer Komprimierung erneut gelesenen Dateien, die verlorenen Details oder die Qualität der Antworten. Wo diese mehr zählen, schalte `Selbst` aus: das Panel gibt dann nur einen Hinweis.

## Die Seite im Panel

Drücke `t`, dann `Kontext`. Die Seite, von oben:

| Zeile | Was sie zeigt |
|---|---|
| `Kontext` | Den Anteil und die Tokens im Verhältnis zum Fenster (`~`, solange geschätzt), `▲` und einen gelben Anteil ab 75% oder mit dem Hinweis. Drücke sie, um zu komprimieren, nach einer Bestätigung. Solange eine Komprimierung wartet oder läuft: `‖ eingereiht`, dann `komprimiert`. |
| `▲ Komprimieren lohnt sich` | Mit dem Hinweis: was Komprimieren jetzt pro Anfrage spart. |
| `Basis` | Was eine Anfrage direkt nach der letzten Komprimierung mittrug, oder `wird bei der nächsten Anfrage gemessen`. |
| `Nächste` | Wo der Punkt liegt (`ab ~500.0k`); sobald der Kontext darüber ist, was am Ende der Runde kommt; `die von Claude Code, nahe am Limit`, wo der Punkt über 90% liegt. |
| `Letzte Komprimierung` | Wie lange her, egal wer sie gestartet hat. |
| `Einstellungen` | Welche Einstellungen gelten: `Global` oder `Diese Sitzung`. |
| `Schwelle`, `Selbst`, `Ton`, `Toast` | Die geltenden Einstellungen, jede mit einer Zeile dazu. |

`h` öffnet die Hilfe der Seite, die jede Zeile erklärt; `t` geht zurück zur Optimierungsseite.

## Risiken

- **Eine Komprimierung entfernt Details.** Das Modell liest womöglich Dateien erneut, fragt erneut nach und macht manchmal einen Fehler. Das Panel komprimiert standardmäßig von selbst, und seine Hilfe sagt, was das kostet; wo die Arbeit die Details braucht, schalte `Selbst` aus, dann kommt stattdessen ein Hinweis.
- **Das Warten.** Eine Komprimierung dauert etwa 80 Sekunden. Sie startet am Ende einer Runde, und eine Nachricht, die du währenddessen tippst, wartet in der Schlange.
- **Der Hinweis könnte nerven**, wenn er oft käme. Die Schutzgrenze über der Basis und der 10-Minuten-Abstand dünnen ihn aus, und er kommt einmal je Zyklus.
- **Claude Code könnte seine eigene Komprimierung ändern.** Die 90%-Decke und die Messung der Basis hängen nicht davon ab, wie es komprimiert.

## Was sie nicht tut

- **Mehrere feste Stufen.** Die Schutzgrenze über der letzten Basis ersetzt sie, auf jedem Fenster.
- **Subagenten komprimieren.** Nur die Hauptunterhaltung.
- **Während einer Runde komprimieren.** Nur am Ende einer Runde.
- **Die Einstellungen oder Umgebungsvariablen von Claude Code ändern.** Ihre eigenen Optionen gehören dem Mod, in `/config`.
- **Im Leerlauf komprimieren.** Das macht Claude Code selbst, nach etwa einer Stunde.

## Kosten und Daten

- **Die Seite kostet nichts.** Sie liest den Verbrauch, den Claude Code für die Sitzung meldet; kein Modellaufruf, kein Netzwerkaufruf.
- **Eine Komprimierung kostet einen Zusammenfassungsaufruf**, in deiner Sitzung ausgeführt wie getippt: etwa $0.41 bei 452k Tokens auf Claude Opus 5.5 in unserer Live-Prüfung (zu API-Preisen).
- **Was sie speichert:** die globalen Optionen in den Benutzereinstellungen von Claude Code (`/config`) und die zwei Sätze von Einstellungen dieser Sitzung in der Aufzeichnung der Sitzung im eigenen Speicher des Mods. Keinen Text der Unterhaltung.
