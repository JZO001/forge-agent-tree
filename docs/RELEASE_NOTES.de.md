# Versionshinweise

## 0.2.1 (2026-11-30)

Die Standardwerte der Seite des Kontexts, zwei Änderungen an der Token-Diät und die großen Themendateien der Wissensbasis.

- **Der Optimierer teilt große Themendateien auf:** `► planen` nimmt jetzt auch jede Themendatei über ihrem Größenlimit und teilt sie nach Abschnitten, wortwörtlich, in Dateien derselben Ebene auf; die Karte des Kerns nennt jede neue Datei in der Zeile ihrer Elterndatei. Eine Datei, die sich nicht teilen lässt, eine Datei, die eine Aufteilung über dem Limit ließe, und eine Aufteilung, die du auslässt, bleiben ganz und werden nicht erneut vorgeschlagen, bis sie um ein Zehntel wachsen. `plan` mit dem Pfad einer Datei plant sie erneut (siehe [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.de.md)).
- **Die Prüfung kommt nach einem Aufräumen zur Ruhe:** Überschriften und die Kopfzeile einer aufgeteilten Datei zählen nicht mehr als Wiederholungen, und ein Fund, den das Aufräumen bewusst behält, wird festgehalten und bleibt aus dem Urteil heraus, bis sich sein Text ändert.
- **Die Wissensbasis-Seite sagt, was sie tut:** die Zeilen des Optimierers nennen die Aufteilung der Themendateien und dass der volle Durchgang nur umformuliert; `► planen` pulsiert bei einer Themendatei über ihrem Limit; ein Widerspruch steht unter der letzten Prüfung als deine Entscheidung, und wo es die Lernzeile der Richtlinie ist, nennt die Seite die Zeile `Lernen`, die ihn klärt. Solange Claudes Runde läuft, pulsiert nichts auf der Seite.
- **Ein Kern ohne die Lernregel sperrt die Seite nicht mehr:** der geführte Start endet, sobald es einen Kern mit einer Richtlinie gibt. Eine blaue Zeile sagt, dass Claude dann nur auf Anfrage lernt. Nach einem `write`, das nichts geschrieben hat, kommt `► schreiben` nur einmal zurück.

- **Komprimierung standardmäßig von selbst:** an der Schwelle führt der Mod `/compact` jetzt am Ende einer Runde selbst aus (`Selbst` auf der Seite des Kontexts ist an). Schalte es aus, um stattdessen den Hinweis zu bekommen. Eine Komprimierung kostet einen Zusammenfassungsaufruf, und Details gehen verloren.
- **Standardmäßig gelten die Einstellungen dieser Sitzung:** eine neue Sitzung startet mit `Diese Sitzung` gewählt auf der Seite des Kontexts, sodass eine Änderung dort in dieser Sitzung bleibt. Um die Einstellungen auch für neue Sitzungen zu ändern, wähle zuerst `Global` oder setze sie in `/config`.
- **Die Hilfe der Seite des Kontexts** sagt das.
- **Die Token-Diät bleibt beim Ordner des Projekts:** änderte sich eine Option, während Claude in einem Unterordner des Projekts arbeitete, hielt der Mod diesen Unterordner für das Projekt. Die Seite `Token-Diät` maß dann keine Sitzungen und zeigte nichts als weggelassen, und die weggelassenen Tools kamen in die Sitzung zurück, bis sie neu gestartet wurde. Der Mod bleibt jetzt bei dem Ordner, in dem die Sitzung gestartet wurde.
- **Die Token-Diät, alles auf einmal:** auf der Seite `Token-Diät` lässt `► alle weglassen` neben dem Namen einer Gruppe alle Vorschläge dieser Gruppe weg, und `↺ alle zurückholen` neben `Weggelassen` holt alle zurück.
- **Videos:** vier kurze Videos mit englischem Kommentar zeigen den Agentenbaum, die Wissensbasis, die Seite des Kontexts und die Token-Diät. Die README und die drei Anleitungen verlinken sie.

## 0.2.0 (2026-11-30)

Die Wissensbasis-Skills, die Optimierungsseite, die Token-Diät und das Komprimieren aus dem Panel.

- **Wissensbasis-Skills:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` und `/forge-kb-optimize` richten die Anweisungsdateien ein, die Claude Code in jede Sitzung lädt, prüfen, erweitern und teilen sie (siehe [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.de.md)).
- **Die Optimierungsseite** (`t`): eine Zeile je Technik, die Wissensbasis, der Kontext und die Token-Diät, jede öffnet ihre eigene Seite.
- **Die Wissensbasis-Seite:** was jede Sitzung lädt, das Urteil der letzten Prüfung, eine Schaltfläche je Skill, ein geführter Start für eine neue Wissensbasis, die eigenen Größenlimits jedes Projekts und Optionen, von selbst zu prüfen oder zu lernen (standardmäßig aus, da sie Tokens kosten).
- **Die Token-Diät:** sie misst, was jede Anfrage trägt, das das Projekt nie nutzt, und lässt ungenutzte Tools und MCP-Server auf Knopfdruck weg (`► weglassen`, `↺ zurückholen`). Ein Agent, der immer wieder in denselben Fehler läuft, bekommt ein gelbes `↻` mit der Zahl (siehe [TOKEN_DIET.md](TOKEN_DIET.de.md)).
- **Belege für Regeln:** das Lernen schreibt zu jeder Regel, die es aufnimmt, einen kleinen Detektor, und die Prüfung meldet die Regeln, denen die jüngsten Sitzungen widersprechen.
- **Komprimieren aus dem Panel:** das `▾` vor dem Kontextanteil öffnet eine Bestätigung, `► jetzt komprimieren`.
- **Komprimieren an einer Schwelle:** die Kontextseite zeigt, wann sich das Komprimieren lohnt. Standardmäßig gibt das Panel einen Hinweis (das `▾` pulsiert, einmal ein Ton und ein Toast); mit eingeschaltetem Schalter komprimiert das Mod am Ende einer Runde von selbst. Die Einstellungen können global oder die der jeweiligen Sitzung sein.
- **Jede Seite hat eine eigene Hilfe,** und jede Hilfe und Seite, die höher ist als das Panel, blättert mit `j` und `k`.
- **Die Farben der Seiten:** was gedrückt werden kann, ist cyan mit seinem Zeichen; ein Ergebnis hat die Farbe dessen, was es bedeutet.
- **Das Lauflicht der Balken** ist ein sehr heller Ton der eigenen Farbe des Balkens, leichter zu sehen.
- **Ein Komprimieren wird erkannt, ohne `session.compact` zu haken,** sodass der Hook eines anderen Plugins auf dieses Ereignis nicht mehr bei jedem Komprimieren eine Meldung bringt.
- **Die Anleitungen** sind nach `docs/` gezogen und in alle 24 Sprachen des Panels übersetzt, die README auch, mit einer Sprachzeile oben; die Hilfe einer Seite verlinkt ihre Anleitung in der Sprache des Panels.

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
