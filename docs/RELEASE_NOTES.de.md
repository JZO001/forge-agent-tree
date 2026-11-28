# Versionshinweise

## 0.1.1 (2026-11-23)

Korrekturen nach einem Live-Test der ersten Version, dazu eine neue Sprache.

- **Themenwechsel erreichen das HUD sofort.** Das Erscheinungsbild (Thema, reduzierte Bewegung) wird jede Sekunde gelesen, sodass `/theme` das Forge HUD innerhalb einer Sekunde neu einfärbt statt erst nach bis zu 10.
- **Die Zeile über dem Prompt** (bei geschlossenem Panel) wird nach der Zeile von token-weather neu geschrieben: das Wetterwort, der Kontextanteil, die Sparkline und die Änderung der letzten Runde, mit dem Kontextbalken anstelle der Streifen von token-weather. Ist die eigene Zeile von token-weather zu sehen, tritt unsere zur Seite; der Teil mit den Agenten erscheint nur, solange etwas arbeitet oder wartet.
- **Beim Blättern mit der Tastatur bleibt der Fokusrahmen auf den Blätter-Schaltflächen.** Wiederholtes Drücken von `▼` blättert weiter, `+ n weitere` landet auf `▼`, und der Rahmen springt nicht mehr zum `✎` einer Zeile oder zur Tastenzeile.
- **Eine neue Option, Abstand** (Benachrichtigungsseite und `/config`): die Zeit zwischen zwei Benachrichtigungen einer Art, `0`, `5`, `10` (Standard), `20`, `30` oder `60` s. Früher fest 30 s, was eine zweite „Runde fertig“ zu lange zurückhielt. Das Zurückhalten des Hosts folgt dem Abstand.
- **Das Ende der Hauptrunde benachrichtigt und tönt nur bei einer Runde, die du gestartet hast.** Esc oder das Aufwecken durch eine Hintergrundaufgabe oder einen geplanten Prompt beendet eine Runde leise.
- **Arbeit, die über `/clear` oder `/resume` hinaus läuft, geht nicht mehr verloren.** Laufende Workflow-Läufe (ganz, mit ihren beendeten Agenten) und laufende Agenten wandern in den neuen Baum.
- **Ein Agent, der auf deine Erlaubnis wartet, wird jetzt als wartend angezeigt.** Die Liste der Engine meldet einen solchen Agenten während des ganzen Dialogs als laufend, daher behielt die Zeile den Spinner. Jetzt zeigt die Zeile etwa eine Sekunde nach dem Öffnen des Dialogs das gelbe, blinkende `‖`, mit dem Log-Eintrag, dem Sonar und der Benachrichtigung „Agent wartet“, und geht wieder an die Arbeit, sobald du antwortest. Im Auto-Modus zeigen die Entscheidungen des Klassifikators kein Warten.
- **Kroatisch** (`hr`) kommt als Sprache hinzu: insgesamt 24.
- Versionshinweise (diese Datei) und die Versionszeile der Hilfe.

## 0.1.0 (2026-11-20)

Erste Version.

- Das Seitenpanel **Agent Tree // Forge**: die Agenten der Sitzung als Live-Baum, mit der Kopfzeile (Modell, Effort, Kontext, Limits, Advisor, Team), dem Log und der Tastenzeile.
- Auswahlpanels für das Hauptmodell, den Effort und den Advisor, für neue Subagenten und für einen laufenden Subagenten; Nachrichten an einen Subagenten.
- Workflow-Läufe als je eine Zeile, zugeklappt oder geöffnet; der ganze Baum seitenweise.
- Das Erscheinungsbild Forge HUD mit seiner Bewegung und Sci-Fi-Töne.
- Benachrichtigungen (über den eigenen Kanal des Nutzers, als Windows-Benachrichtigung, wo Claude Code keinen hat), jedes Ereignis mit eigenem Schalter.
- 23 Sprachen, helle und dunkle Themen, ein Schalter für reduzierte Bewegung.
- Eine optionale tägliche Prüfung auf eine neuere Version, abschaltbar mit der Option Automatisch aktualisieren.
