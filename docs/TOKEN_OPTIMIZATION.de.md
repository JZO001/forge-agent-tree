# Token-Optimierung

Wir arbeiten an Wegen, in Claude Code weniger Tokens zu verbrauchen, ohne schlechtere Antworten zu bekommen. Diese Seite hält jede Technik offen fest, damit jeder unsere Aussagen überprüfen kann:
- was wir getan haben;
- was wir gemessen haben;
- was es gekostet hat;
- was schiefging.

Die Methoden sind für jedes Projekt geschrieben. Die Zahlen stammen aus den Projekten, die wir gemessen haben, und sind als Beispiele gekennzeichnet.

| Technik | Stand |
|---|---|
| [Optimierung der Wissensbasis](#optimierung-der-wissensbasis) | **Im Mod seit 0.2.0.** Vier Skills und eine Seite im Panel richten die Wissensbasis eines Projekts ein, prüfen sie, halten sie aktuell und optimieren sie (siehe [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.de.md)). Ein Verhaltenstest an echten Coding-Aufgaben fand die Aufteilung für die Qualität sicher, während ihre Ersparnis vom Projekt abhing ([Beispiel 4](#beispiel-4-verhaltenstests-an-echten-coding-aufgaben-november-2026)), und eine Woche echter Arbeit nach der Aufteilung dieses Repositorys sparte 20% ihrer Kosten ([Beispiel 5](#beispiel-5-eine-woche-echter-arbeit-nach-der-aufteilung-november-2026)); deshalb schätzt der Optimierer die Bilanz, bevor er aufteilt ([Die Bilanz des Optimierers](#die-bilanz-des-optimierers)). Die Methode unten funktioniert auch von Hand. Nichts, was Tokens kostet, läuft, wenn du es nicht startest oder eine von zwei Optionen einschaltest, die standardmäßig aus sind. |
| [Token-Diät](#token-diät) | **Im Mod seit 0.2.0.** Eine Seite im Panel misst, was jede Anfrage mitträgt, das die Sitzungen eines Projekts nie nutzen, bietet an, die ungenutzten Tools und MCP-Server auf einen Druck wegzulassen, und markiert einen Agenten, der immer wieder in denselben Fehler läuft (siehe [TOKEN_DIET.md](TOKEN_DIET.de.md)). Sie ruft kein Modell auf und kostet keine Tokens. |
| [Komprimierung ab einer Schwelle](#komprimierung-ab-einer-schwelle) | **Im Mod seit 0.2.0.** Am Ende einer Runde, wo der Kontext eine Schwelle erreicht hat (standardmäßig 50%) und seit der letzten Basis um 200k Tokens gewachsen ist, komprimiert das Panel selbst (seit 0.2.1 standardmäßig an) oder sagt, mit ausgeschaltetem Schalter, dass sich Komprimieren lohnt (siehe [CONTEXT.md](CONTEXT.de.md)). Ein Nachspielen echter Transcripts bezifferte die Ersparnis bei 50% auf 15–18% der Kosten der Hauptunterhaltungen, vor dem, was eine Komprimierung verliert. |
| [Delegationshinweise: Modell und Effort für Teilaufgaben](#delegationshinweise-modell-und-effort-für-teilaufgaben) | **Forschung, abgeschlossen.** Drei Schritte sind gemessen (November 2026). Das Modell folgt dem Hinweis, wenn es delegiert, delegiert aber selten, und bei Aufgaben mit einem Prompt sparte Delegieren nichts. Bei Suchfragen kam das kleine Modell bei mittlerem Effort mit 3% der Kosten innerhalb unserer Messlatte an das große heran. In einem A/B-Test an realistischen Aufgaben delegierte das Modell einmal in 60 Sitzungen, und weder der Hinweis noch das Routing durch den Mod senkte die Kosten ([Was der A/B-Test zeigte](#was-der-ab-test-zeigte)). Nichts ist gebaut. |

## Optimierung der Wissensbasis

### Das Problem

Claude Code lädt die Anweisungsdatei eines Projekts in **jede** Sitzung: `CLAUDE.md` und über sie `AGENTS.md`. Jeder Universal-Subagent und jeder Workflow-Agent lädt sie erneut. Eine solche Datei wächst mit dem Projekt, bis der größte Teil nur für wenige Aufgaben relevant ist. Im ersten Repository, das wir gemessen haben, hatte sie 91 KB erreicht, etwa 30 000 Tokens, geladen in jede Sitzung und jeden Agenten.

### Der Ansatz

- **Ein kleiner Kern**, den jede Aufgabe braucht, bleibt in der Anweisungsdatei.
- **Themendateien** (`AI/*.md`) nehmen den Rest auf, ein Thema je Datei.
- **Eine Karte** im Kern nennt für jede Themendatei die Aufgaben, vor denen ihr Lesen Pflicht ist.
- **„Always“:** einige Regeln, die jede Aufgabe einhalten muss und die mehrere Themen betreffen, bekommen eine einzeilige Zusammenfassung im Kern, mit einem Verweis auf ihre Datei.

Wie die Skills des Mods das einrichten und in Form halten, steht in [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.de.md). Dieses Kapitel behandelt zwei weitere Dinge:
- die Methode, eine bestehende, groß gewordene Anweisungsdatei in diesen Aufbau zu überführen, ohne etwas zu verlieren;
- wie man erkennt, ob sich die Überführung gelohnt hat.

### Die Methode

1. **Sichern.** Jeder Lauf kopiert zuerst die Dateien, die er anfassen wird. Anweisungsdateien sind oft von git ignoriert oder nicht committet, daher kann man sich nicht darauf verlassen, dass git sie wiederherstellt.
2. **Vorher ein Inventar anlegen.** Zerlege die Wissensbasis in atomare Elemente, jedes eine Regel, Entscheidung, Tatsache, Lektion, Prozedur oder Referenz. Jedes Element hat:
   - eine Aussage in einem Satz;
   - eine Stärke: must, should oder info;
   - ein exaktes Zitat aus der Quelle, mit seiner Zeile;
   - ein Datum, wer es entschieden hat, und den Grund, wenn der Text sie nennt.

   Ein Skript prüft, dass jedes Zitat wortwörtlich in der Quelle steht und dass jede Überschrift und jeder Absatz abgedeckt ist.
3. **Phase 1: wortwörtlich verschieben.** Die Abschnitte wandern unverändert in Themendateien. Nur die Karte des Kerns, seine einzeiligen Zusammenfassungen („Always“) und seine Arbeitsregeln sind neuer Text. Ein Skript prüft dann, dass jede nicht leere Zeile der alten Datei unverändert in den neuen Dateien steht.
4. **Nachher vergleichen.** Weil die Verschiebung wortwörtlich ist, lässt sich die zitierte Zeile jedes Elements maschinell finden. Seine Ladebedingung ergibt sich aus der Karte:
   - **im Kern geblieben:** immer geladen;
   - **ausgelagert:** nur bei seinem Auslöser geladen;
   - **unerreichbar:** kein Auslöser führt dorthin;
   - **verloren.**
5. **Phase 2: sorgfältig verdichten.**
   - **Was geht:** Wiederholungen, veralteter Text, Verweise auf einen Abschnitt allein über seinen Titel und Weitschweifigkeit.
   - **Was bleibt:**
     - eine Entwurfsentscheidung, auch wenn der Code sie umsetzt, weil der Code nicht zeigt, dass sie eine Anforderung ist;
     - jede Regel, Zahl, Bedingung, jeder Grund und jedes Datum.
   - **Das Änderungsprotokoll:** jede Änderung kommt hinein, mit ihrer Art, dem alten Text wortwörtlich, dem neuen Text und warum.
   - **Die Prüfung:** ein Skript prüft, dass jede Zeile der alten Dateien entweder noch da ist oder im Protokoll erklärt wird. Dann spielt es das Protokoll nach: jede protokollierte Änderung, auf den alten Text angewandt, muss genau den neuen Text ergeben.
6. **Die Wissensprüfung ablegen.** Dieselben Fragen gehen an die alte und die neue Wissensbasis, um zu sehen, ob das Modell die Regeln noch findet und anwendet (Einzelheiten unten).
   - Sie ist ihre Kosten nach einer Aufteilung wert.
   - Nach einer Verdichtung führe sie nur für die Dateien aus, die um mindestens 10% geschrumpft sind.

#### Die Wissensprüfung

- **Fragen aus dem alten Inventar:** einige zum Kern und zu jeder Themendatei. Unsere erste Prüfung hatte 60 Fragen, 8 zum Kern und 4 für jede Themendatei.
  - **Szenariofragen** (44 der 60): eine realistische kleine Aufgabe, deren richtige Antwort von einer Regel abhängt, ohne sie zu nennen. Zum Beispiel: „Du fügst `started 3m ago` zu einer Agentenzeile hinzu: welche Farbe nehmen `3m` und `ago` an?“
  - **Wissensfragen** (16 der 60).
  - Jede Frage hat einen Antwortschlüssel und eine „falsch, wenn“-Bedingung.
- **Zwei Sandboxes.** Beide sind lokale Klone des Repositorys ohne Remote. Eine enthält die alte Anweisungsdatei, die andere den neuen Kern und die Themendateien.
- **Frische Headless-Sitzungen.** Jede Frage läuft in jeder Sandbox in einer neuen `claude -p`-Sitzung, zweimal:
  - nur die Tools Read, Grep und Glob stehen zur Verfügung;
  - keine MCP-Server und keine gespeicherte Sitzung.

  Das Log der Sitzung zeigt, welche Themendateien das Modell gelesen hat.
- **Blinde Bewertung.** Eine eigene Sitzung in einem neutralen Ordner bewertet die vier Antworten auf jede Frage gegen den Schlüssel. Sie sieht sie unter gemischten Bezeichnungen und erfährt nie, welche Wissensbasis welche geschrieben hat.
- **Regression:** die alte Wissensbasis schneidet im Durchschnitt mindestens einen halben Punkt besser ab, wobei bestanden als 1, teilweise als 0.5 und durchgefallen als 0 zählt.

### Die Ersparnis schätzen

Die Ersparnis lässt sich vor der Aufteilung aus dem eigenen Verlauf des Projekts schätzen, ohne Modellaufruf. Claude Code führt ein lokales Transcript jeder Sitzung (`~/.claude/projects/<project>/`). Jede Modellanfrage darin hält ihre Tokens fest:
- in den Prompt-Cache geschrieben;
- aus ihm gelesen;
- ungecachte Eingabe;
- Ausgabe.

Die Schätzung spielt diese vergangene Arbeit nach, als wäre der kleinere Kern schon im Einsatz gewesen.

- **Der Unterschied je Laden (Δ):** um wie viele Tokens der immer geladene Teil kleiner wird. Die Dateigrößen liefern eine kostenlose Schätzung; zwei kurze Headless-Läufe, einer je Aufbau, messen ihn.
- **Welche Anfragen die Anweisungsdatei tragen:**
  - die Hauptsitzung, Universal-Subagenten und Workflow-Agenten laden sie;
  - eingebaute Suchagenten (etwa Explore und Plan) und Guide-Agenten nicht.
- **Geschrieben oder gelesen:**
  - Bei einem Kaltstart wird die Datei in den Cache geschrieben. Das gilt für eine neue Sitzung oder einen neuen Agenten, die erste Anfrage nach einer Komprimierung und einen abgelaufenen Cache. Bei einer Lebensdauer von einer Stunde kostet ein Schreiben das Doppelte des Eingabepreises.
  - Bei jeder anderen Anfrage wird sie zu einem kleinen Bruchteil des Eingabepreises gelesen.
  - Die Nutzungsangaben jeder Anfrage zeigen, was zutrifft.
- **Der Advisor** liest das weitergeleitete Transcript ungecacht, daher zahlt jede Beratung für die Datei zum Eingabepreis des Advisor-Modells.
- **Was zurückkommt:**
  - Die Themendateien, die eine Aufgabe liest, bleiben im Rest dieses Kontexts.
  - Sie zu lesen kann zusätzliche Runden brauchen, und jede zusätzliche Runde liest den ganzen Kontext neu.

**Ohne Verlauf** (ein neues Projekt oder eine aus einem anderen Projekt kopierte Anweisungsdatei) gibt es nichts nachzuspielen. Die Prüfung zeigt dann:
- den Gewinn je Ereignis: eine gecachte Anfrage, ein Kaltstart, ein neuer Agent, eine Advisor-Beratung;
- allgemeine Beispielsitzungen, als Beispiele gekennzeichnet.

Sie sagt auch, dass noch keine Projektdaten existieren und dass sich eine echte Schätzung nach einigen Tagen Arbeit lohnt.

#### Beispiel: das erste Repository

Das ist eine Projektion, keine Messung. Sie nimmt zwei Arbeitstage am Repository vor der Aufteilung ($497 zu API-Preisen) und berechnet sie mit den Dateigrößen danach neu.

| Pro Kontext gelesene Themendateien | Nettoersparnis | Bleibt positiv, solange die Lesezugriffe weniger hinzufügen als |
|---|---|---|
| keine (die Obergrenze) | 6.0% | 12.8% mehr Runden |
| 2 | 5.0% | 10.7% mehr Runden |
| 4 | 4.0% | 8.6% mehr Runden |
| alle 13 | −0.2% | nie: sie verliert schon ohne zusätzliche Runden |

- **Die Obergrenze in Tokens:**
  - 18% weniger in den Cache geschrieben;
  - 6.5% weniger aus ihm gelesen;
  - 6.8% weniger ungecachte Advisor-Eingabe.
- **Lange Hauptsitzungen gewinnen wenig.** Ihr Kontext geht in die Hunderttausende Tokens, daher sind 30 000 weniger ein kleiner Anteil, und Cache-Lesezugriffe sind günstig.
- **Kaltstarts gewinnen am meisten:** neue Agenten, Headless-Läufe, ein abgelaufener Cache. In den kurzen Headless-Läufen der Prüfung kostete der neue Aufbau 44% weniger je Frage.
- **Jede Themendatei zu lesen verliert.** Die Aufteilung lohnt sich nur bei präzisen Auslösern.
- **Die Bilanz hängt von zwei Dingen ab, die an echter Arbeit noch nicht gemessen sind:**
  - wie viele Themendateien ein Kontext liest;
  - wie viele Runden das hinzufügt.

  Eine spätere Messung an echten Sitzungen mit dem neuen Aufbau ersetzt diese Annahmen. Wie jede Schätzung hier läuft sie nur, wenn du sie verlangst. Eine Woche nach der Aufteilung war es so weit: [Beispiel 5](#beispiel-5-eine-woche-echter-arbeit-nach-der-aufteilung-november-2026).

### Was wir gelernt haben (und was ein Tool tun muss)

1. **Erst wortwörtlich verschieben, später verdichten.** Eine wortwörtliche Verschiebung lässt sich per Skript als verlustfrei beweisen: 502 von 502 Zeilen bei unserer ersten Aufteilung. Umformulieren lässt sich so nicht beweisen, daher kommt es zweiter, mit Änderungsprotokoll, nachdem die erste Phase genehmigt ist.
2. **Immer sichern.** In unserem ersten Projekt waren die Anweisungsdateien von git ignoriert, git hätte sie also nicht wiederhergestellt.
3. **Gib den Bewertern des Inventars einen einzigen Bewertungsmaßstab.**
   - Unsere sechs Bewerter, jeder an seinem eigenen Ausschnitt, stuften zwischen 12% und 85% ähnlichen beschreibenden Textes als „must“ ein, sodass die Zahlen nicht vergleichbar waren.
   - Alles in einem Durchgang neu zu bewerten, mit einem Maßstab und gemeinsamen Beispielen, behob das: 703 must, 4 should, 254 info.
4. **„0 unerreichbar“ beweist nichts,** wenn Karte und Dateien aus derselben Liste stammen: jede Datei ist per Konstruktion erreichbar. Nur Verhaltenstests zeigen, ob ein Auslöser bei einer echten Aufgabe auslöst.
5. **Prüfe die Zusammenfassungszeilen.** Die einzeiligen Zusammenfassungen des Kerns sind neuer Text. Zwei unserer ersten sieben waren gegenüber der Quelle ungenau. Die Regeln, die sie falsch wiedergaben:
   - Modellnamen und Zeichen werden nicht übersetzt;
   - drei Wetterzeichen sind die bekannte Ausnahme von der Ein-Zellen-Regel.
6. **Benenne einen Auslöser nach dem Thema, nicht nur nach Dateien.**
   - Unsere Prüfung fand zwei Auslöser, die Dateien nannten, aber nicht das Thema. Eine Frage zum Protokollieren von Benachrichtigungen öffnete nie die Datei zu Benachrichtigungen, daher kannte das Modell eine Regel nicht, die genau diesen Hook verbietet.
   - Beide Auslöser zu erweitern behob es.
   - Für eine themenübergreifende Regel, deren Bruch teuer ist, wirkte eine einzeilige „Always“-Zusammenfassung im Kern auch dort, wo die Themendatei nicht geöffnet wurde.
7. **Eine einzelne Punktzahl kann eine Wissenslücke verbergen.**
   - Bei einer Frage scheiterten beide Versionen am strengen Schlüssel. Aber die alte zitierte die verbietende Regel und wies auf den Konflikt hin, während die neue die Regel gar nicht kannte.
   - Bewerte zwei Dinge getrennt: **kennt** die Antwort die Regel, und **hält** sie sie **ein**.
   - Steht die Aufgabe im Konflikt mit einer Regel, zählt es als richtig, den Konflikt zu benennen und nachzufragen.
8. **Die Prüfung findet auch Abweichungen zwischen Wissensbasis und Code.**
   - In unserer Prüfung öffnete die neue Version einen Test und berichtete, was er wirklich tut: er testet 7 Breiten. Die Anweisungsdatei sagte „jede Breite von 36 bis 120“, und die alte Version wiederholte das.
   - Es sah nach einer Regression aus. Es war eine falsche Regel, und wir korrigierten den Text.
   - Ein Tool muss solche Fälle als eigene Kategorie melden: Wissensbasis und Code widersprechen sich.
9. **Die Bewertung ist verrauscht.** Dieselbe Antwort wurde einmal mit „bestanden“ und einmal mit „teilweise“ bewertet, je nachdem, welche Antworten daneben bewertet wurden. Wiederhole jede Frage, mindestens zweimal je Version, und zähle eine Regression nur, wenn sie konsistent ist.
10. **Der Runner muss das Budget exakt einhalten.**
    - Unser erster Wiederholungslauf zählte die Kosten früherer Läufe doppelt und hielt nach einem Lauf an. Wir haben es behoben.
    - Alle ersten Versuche vor jedem zweiten Versuch laufen zu lassen bedeutet, dass ein Budgetstopp trotzdem jede Frage in beiden Versionen einmal beantwortet hinterlässt.
11. **Experimentiere in einer Sandbox.** Nutze lokale Klone ohne Remote, keine MCP-Server und schreibgeschützte Tools, damit keine Testsitzung irgendwohin pushen, posten oder schreiben kann.
12. **Subagenten können frische Sitzungen nicht ersetzen.**
    - Ein Subagent arbeitet im Ordner des Elternteils, bekommt die Anweisungen so wie der Elternteil und erbt dessen Rahmung.
    - Nur eine eigene Headless-Sitzung zeigt, wie sich eine neue Sitzung mit einer bestimmten Wissensbasis verhält, und nur sie meldet ihre genauen Tokens und Kosten.
13. **Sei ehrlich zur Ersparnis.**
    - In der Hauptunterhaltung wird die Anweisungsdatei aus dem Cache gelesen, was einen Bruchteil eines Cents je Anfrage kostet, daher ist die Ersparnis dort klein.
    - Sie ist größer, wo viele Agenten starten oder der Cache kalt wird, und jede Sitzung gewinnt Platz im Kontext.
    - Wir versprechen keinen Qualitätsgewinn.
    - Bei einem Abonnement können wir nicht sagen, wie viel langsamer die Limits verbraucht werden.
14. **Der große Gewinn ist die Aufteilung. Verdichten ist eine Korrektur.**
    - In beiden gemessenen Projekten verringerte die Aufteilung den immer geladenen Text um 86% und 69%.
    - Sorgfältiges Verdichten gewann 0.6% und 2.2%.
    - Sein Wert ist Korrektheit: veralteter Text, Widersprüche und falsche Verweise verschwinden.
15. **Arbeite also in dieser Reihenfolge:**
    1. prüfen;
    2. aufteilen, wenn der Kern über seinem Größenlimit liegt und ein großer Teil nur zu einem Thema gehört;
    3. dann aufräumen, von Hand oder geführt.
16. **Eine Kartenzeile wird in jeder Sitzung bezahlt.** Gib ihr nur die Datei und ihren Auslöser. Bei einer unserer Aufteilungen kostete eine Beschreibung in jeder Zeile 6 KB für sieben Zeilen.
17. **Spiele das Änderungsprotokoll nach.** Eine Zeilenprüfung übersieht eine Änderung, die über mehrere Zeilen läuft. Jede protokollierte Änderung, auf den alten Text angewandt, muss genau den neuen Text ergeben.
18. **Die Aufteilung schadete der Qualität bei echten Coding-Aufgaben nicht.** Bei 22 echten Aufgaben und 44 kurzen Fragen in zwei Projekten brach die aufgeteilte Version höchstens 0.25 Regeln je Lauf mehr und verfehlte nie konsistent eine Regel. Zwei ihrer Auslöser lösten bei einer Aufgabe nicht aus, die sie hätten abdecken sollen; wir schärften sie nach, und ein Wiederholungslauf las beide Dateien.
19. **Ob die Aufteilung Geld spart, hängt davon ab, was eine Aufgabe zurückliest.** Die Ersparnis ist, was den Kern verlässt; die Kosten sind, was eine Aufgabe zurückliest, plus eine Runde für jede Datei, die sie liest. Wo 136 KB den Kern verließen, kosteten echte Aufgaben 20% weniger. Wo 35 KB den Kern verließen und zwei kleine Dateien davon in jedem Lauf gelesen wurden, kosteten sie 15% mehr.
20. **Behalte im Kern, was die meisten Aufgaben brauchen, und fasse kleine Dateien, die zusammen gelesen werden, in einer zusammen.** Eine kleine Datei, die jede Aufgabe liest, spart nichts: sie landet ohnehin im Kontext und kostet obendrein eine Runde.

### Beispiel 1: die erste Aufteilung (dieses Repository, November 2026)

> Dieses Repository hält seine Anweisungsdateien, seine Themendateien und den Arbeitsordner der Optimierung lokal (von git ignoriert), daher stehen die hier genannten Dateien nicht auf GitHub. Das ist ungewöhnlich: die meisten Projekte teilen ihre Wissensbasis im Repository, und Init des Mods tut das standardmäßig.

Alle Zahlen stammen aus einem Repository, Claude Opus 5.5 mit den Einstellungen des Nutzers, und API-Preisen. Bei einem Abonnement wird dieselbe Arbeit stattdessen gegen die Nutzungslimits gezählt.

| | Vorher | Nachher |
|---|---|---|
| Immer geladene Anweisungsdatei | 91 340 Bytes | 12 740 Bytes (Kern) und 13 Themendateien von 3–11 KB |
| Prompt-Tokens eines minimalen Headless-Laufs | 71 962 | 42 031 (**29 931 weniger je Laden**) |
| Punktzahl der Prüfung, nach den Korrekturen aus den Lektionen oben | 0.96 | **1.00** |
| Kosten der Prüfung je Frage (Mittel) | $0.214 | **$0.12** (44% weniger), mit 5.5 statt 3.1 Runden |

- **Die Zahl der Prompt-Tokens ist eine Brutto-Obergrenze.** Sie stammt aus je einem Lauf auf jeder Seite. Die Nettoersparnis je Laden beträgt etwa 29 900 Tokens minus dem, was die Aufgabe aus den Themendateien liest.
- **Claude Code schreibt seinen Prompt-Cache mit der Lebensdauer von einer Stunde.** Bei Opus 5.5 kostet das $8 je Million Tokens, das Doppelte des Eingabepreises. Die Kosten eines Laufs stimmten damit auf den Cent überein. Ein Kaltstart kostet daher mit dem kleineren Kern etwa $0.24 weniger.
- **Das Modell las die Themendatei, zu der eine Frage gehörte, in 74–76% der Läufe.** Wo es das nicht tat, antwortete es meist trotzdem richtig aus dem Kern oder dem Code.
- **Die 60 Fragen der Prüfung sind kurze Frage-Antwort-Aufgaben.** Eine lange Arbeitssitzung zeigt womöglich ein anderes Verhältnis.

**Was es kostete, das herauszufinden:**
- **Das Inventar:** sechs parallele Agenten, insgesamt etwa 796 000 Tokens, mehr als unsere frühere Schätzung für einen ganzen Lauf.
- **Die Stärke in einem Durchgang neu bewerten:** etwa 164 000 Tokens.
- **Die Prüfung schreiben:** etwa 203 000 Tokens.
- **Die zwei Messläufe:** $0.62.
- **Die Prüfung:** etwa $45, gerechnet mit den Läufen, der Bewertung, einem Smoke-Test und einem fehlerhaften Wiederholungsversuch, den wir verwarfen.

**Der einmalige Aufwand für Inventar und Prüfung ist real.** Ob sich die Optimierung selbst bezahlt macht, muss an echter Arbeit gemessen, nicht angenommen werden; eine Woche davon ist in [Beispiel 5](#beispiel-5-eine-woche-echter-arbeit-nach-der-aufteilung-november-2026) gemessen.

### Beispiel 2: dieselbe Wissensbasis verdichten (November 2026)

Zwei Tage nach der Aufteilung war die Wissensbasis auf 115 KB gewachsen. Wir führten Phase 2 darauf sorgfältig aus, wie [die Methode](#die-methode) sie beschreibt, in einer Sandbox-Kopie: ein Modellaufruf je Datei, jeder lieferte den neuen Text und sein Änderungsprotokoll.

Was dabei herauskam:
- **44 Änderungen:** 16 Verweise nennen jetzt eine Datei, 14 Wiederholungen wurden zu einem Verweis auf die Datei, die die Regel enthält, 9 veraltete Passagen und 5 weitschweifige.
  - Eine der veralteten Passagen war ein echter Fehler im Kern: sie zählte noch die Sprachen von vor dem Hinzukommen einer weiteren.
- **Nur 0.6% kleiner** (654 Bytes von 114 KB). Der Kern wurde überhaupt nicht kürzer. Der Gewinn ist Qualität, nicht Tokens.
- **Die Prüfung der Wissensbasis hatte das vorhergesagt.** Diese Prüfung ist jetzt der Skill `forge-kb-check` (siehe [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.de.md)). Ihr Urteil zum Kern war „von Hand aufräumen“, nicht „aufteilen“ oder „verdichten“.
- **Bei 28 der 1 162 Inventarelemente wurde der Wortlaut berührt.** Ein unabhängiger Durchgang fand 27 davon im neuen Text, umformuliert oder zusammengeführt. Das 28. war ein Satz Geschichte, absichtlich entfernt und protokolliert. Keine Regel wurde abgeschwächt.
- **Die volle Prüfung ließen wir aus.** Nach unserer eigenen Regel läuft sie nur für Dateien, die um mindestens 10% schrumpfen, und keine tat es.
- **Die Kosten:** $7.90 (das Inventar dessen, was seit der Aufteilung hinzugekommen war, $1.45, das Verdichten $5.56, die unabhängige Prüfung $0.89).

**Was wir gelernt haben:** das Verdichten einer frisch aufgeteilten, von Hand gepflegten Wissensbasis bringt wenig. Wir hatten erwartet, dass es sich bei einer lohnt, die lange ungeprüft gewachsen war. Bei einem zweiten, größeren Projekt tat es das ebenfalls nicht (unten).

### Beispiel 3: ein zweites, größeres Projekt (November 2026)

Wir versuchten dieselben Schritte an einer Kopie eines zweiten, größeren Projekts. Es ist ein privates, daher werden hier nur Zahlen genannt; seine Dateien, Inventare und Berichte bleiben in der Sandbox. Seine Anweisungsdatei für den Kern war auf 50.8 KB gewachsen, das 3.3-Fache des Standard-Größenlimits von 15 KB. Seine Themendateien enthielten weitere 1.56 MB.
- **Phase 1 am Kern** (eine wortwörtliche Verschiebung in neue Themendateien):
  - Die Aufteilungskarte stammte aus den zwei Läufen der Prüfung der Wissensbasis, zusammengeführt und von einem Modellaufruf festgelegt. Ein Skript verschob dann den Text.
  - **Der Kern ging von 50.8 KB auf 15.5 KB (−69%).** Sieben neue Themendateien nahmen den Rest auf, und eine Zeilenprüfung fand alle 368 Zeilen.
  - Das Urteil der Prüfung wechselte von „weiter aufteilen“ zu „aufräumen“.
- **Ein Fehler unterwegs.** Bei unserem ersten Versuch kam der Kern auf 19.3 KB, weil jede neue Zeile der Karte eine lange Beschreibung trug: 6 KB für sieben Zeilen. Eine Kartenzeile wird in jeder Sitzung bezahlt, daher trägt sie jetzt nur den Titel und den Auslöser.
- **Phase 2, sorgfältig, an einer 25-KB-Themendatei: nur 2.2% kleiner.**
  - 7 Änderungen: 3 Wiederholungen und 4 veraltete Passagen. Eine davon war ein echter Widerspruch: eine alte Regel gegen eine spätere Entscheidung, den die Prüfung ebenfalls gemeldet hatte. Die spätere Entscheidung blieb, und die Änderung wurde protokolliert.
  - Von den 216 Inventarelementen der Datei wurde bei 9 der Wortlaut berührt: 7 sind da, und 2 wurden absichtlich entfernt.
- **Eine bessere Prüfung.** Unsere Zeilenprüfung markierte 3 Zeilen als nicht protokolliert. Nur das Ende jeder hatte sich geändert, und die protokollierte Änderung lief über mehrere Zeilen. Deshalb spielen wir jetzt auch das Protokoll nach. Es ergab genau den neuen Text, hier und für alle 14 Dateien des ersten Repositorys.
- **Die Kosten:** $4.73 (die Aufteilungskarte $1.06, die Prüfung $0.45, Phase 2 $3.22).

**Was beide Projekte zeigen:**
- die Aufteilung brachte den großen Gewinn: −69% des immer geladenen Textes hier, −86% im ersten Repository;
- sorgfältiges Verdichten gewann in beiden wenig an Tokens (0.6% und 2.2%).

Die Lektionen 14 bis 17 oben stammen aus diesen beiden Projekten.

### Beispiel 4: Verhaltenstests an echten Coding-Aufgaben (November 2026)

Die Prüfung in Beispiel 1 stellte kurze Fragen. Dieser Test gab beiden Aufbauten derselben Wissensbasis echte Coding-Aufgaben: derselbe Commit, derselbe Prompt, Claude Opus 5.5 bei hohem Effort, jede Aufgabe zweimal je Aufbau, jeder Lauf in einer frischen Headless-Sitzung in einem eigenen git-Worktree.

- **Die zwei Aufbauten:**
  - **eine Datei:** der Kern mit jeder Themendatei wortwörtlich angehängt; eine Zeilenprüfung bewies, dass jede Zeile da war;
  - **aufgeteilt:** der Kern mit seiner Karte und die Themendateien daneben.
- **Was wir gemessen haben:**
  - **Funktioniert es:** die eigenen Prüfungen des Projekts (hier Typprüfung, Validierung und 711+ Tests; im zweiten Projekt sein Build und seine Tests).
  - **Hat es die Regeln befolgt:** eine Liste von 8 bis 12 Regeln je Aufgabe, vor den Läufen geschrieben, bewertet von einem blinden Modellaufruf, der die Diffs unter zufälligen Buchstaben sah.
  - **Was es kostete,** und der größte Kontext des Laufs.
  - **Welche Themendateien es las.**
- **Die Urteilsregel wurde vorher festgelegt.** Die Aufteilung „lohnt sich“, wenn sie höchstens 0.5 Regeln je Lauf mehr bricht, nie konsistent eine Regel verfehlt (in beiden ihrer Läufe gebrochen, während die Ein-Datei-Version sie in keinem brach), nicht schlechter funktioniert und nicht mehr kostet.

| | Dieses Repository | Das zweite Projekt |
|---|---|---|
| Kern, eine Datei / aufgeteilt | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Aus dem Kern gegangen | 136 KB | 35 KB |
| Kurze Fragen (Kosten) | −44% (die Prüfung, Beispiel 1) | −18%; jeder Aufbau gab 1 schwächere Antwort von 22 |
| Echte Aufgaben | 3 Aufgaben × 2 Aufbauten × 2 Läufe | 2 Aufgaben × 2 Aufbauten × 2 Läufe |
| Echte Aufgaben, Kosten | **−20%** | **+15%** |
| Echte Aufgaben, größter Kontext | −29% | +9% |
| Gebrochene Regeln je Lauf, aufgeteilt minus eine Datei | +0.17 | +0.25 |
| Konsistente Verfehlungen | keine | keine |
| Funktioniert | alle 12 Läufe bestanden jede Prüfung | jeder Lauf mit „gut“ bewertet |
| **Urteil** | **lohnt sich** | **lohnt sich nicht, allein nach den Kosten** |

**Warum sich die Kosten umkehrten:**
- In diesem Repository las eine Aufgabe 4 oder 5 Themendateien, 27–46 KB, weit weniger als die 136 KB, die die Aufteilung aus dem Kern genommen hatte.
- Im zweiten Projekt hatten nur 35 KB den Kern verlassen. Eine Backend-Aufgabe las 6 oder 7 Dateien zurück, eine nach der anderen, und brauchte 12 bis 22 Runden mehr. Jede Runde liest den gecachten Kontext erneut: 1.35 Millionen gecachte Tokens statt 1.0 Millionen.
- Zwei kleine Regeldateien, je etwa 3 KB, wurden in allen vier aufgeteilten Läufen gelesen, Backend und Frontend gleichermaßen. In der Praxis braucht jede Aufgabe sie; im Kern hätten sie weniger gekostet.
- Bei kurzen Fragen war die Aufteilung in beiden Projekten günstiger, weil es wenige Runden gibt und jeder Aufruf den kleineren Kern trägt.

**Zwei Auslöser verfehlten, dann korrigiert.** In diesem Repository wurden zwei Themendateien in keinem der beiden Läufe der Aufgabe gelesen, zu der sie gehörten: eine Aufgabe änderte einen bestehenden Hook, ohne einen hinzuzufügen, die andere änderte eine Zeile, die auch die zweite Ansicht des Panels zeichnet. Keine verursachte mehr gebrochene Regeln als die Ein-Datei-Version. Wir erweiterten beide Auslöser, sodass sie diese Fälle nennen, und ein Wiederholungslauf beider Aufgaben las beide Dateien ($4.10).

**Fehler bei der Messung:**
- **Der Bewerter schnitt lange Diffs ab.** Die Diffs einer Aufgabe hatten etwa 140 KB, weil die Wörter einer Sprache in einer langen Zeile stehen, und unser Bewerter kappte seine Eingabe bei 60 KB. Zuerst wurde jeder Lauf dieser Aufgabe mit 5 gebrochenen Regeln bewertet, weil der Diff die Arbeit „nicht zeigte“. Der Runner stellt jetzt eine lange geänderte Zeile über den Schlüssel ihrer alten Version gegenüber und zeigt nur die Einträge, die sich geändert haben (etwa 31 KB, nichts abgeschnitten). Diese Aufgabe wurde erneut bewertet.
- **Eine maschinelle Prüfung war zu streng.** Sie erwartete eine geänderte Sprachdatei. Ein Lauf nutzte stattdessen ein vorhandenes Wort, was der blinde Bewerter zu Recht akzeptierte.
- **Das Ergebnis eines Probelaufs lag im echten Ergebnisordner,** daher hätte die echte Runde diese Frage übersprungen. Probeläufe schreiben jetzt in einen eigenen Ordner.
- **Ein Prozessfehler, keine Wissenslücke:** im Wiederholungslauf führte ein Lauf die Typprüfung nach seiner letzten Änderung nicht aus und ließ einen Typfehler in seinem eigenen neuen Test zurück. Die Regel, die er brach, steht im Kern, in beiden Aufbauten.

**Die Kosten:** etwa $65 zu API-Preisen: die echten Aufgaben und ihre Bewertung $26.0 hier und $19.6 im zweiten Projekt, die kurzen Fragen $13.7, der Wiederholungslauf der Auslöser $4.10 und die Vorbereitung etwa $1.6.

**Was es für ein Tool bedeutet:** die Aufteilung ist für die Qualität sicher, aber ihre Ersparnis muss vor der Aufteilung geschätzt werden. Die Schätzung wägt ab, was den Kern verlässt, gegen das, was die Aufgaben des Projekts zurücklesen würden. Ein Teil, den die meisten Aufgaben brauchen, bleibt im Kern, und kleine Teile, die zusammen gelesen werden, kommen in eine Datei.

### Beispiel 5: eine Woche echter Arbeit nach der Aufteilung (November 2026)

Die Projektion unter [Die Ersparnis schätzen](#die-ersparnis-schätzen) musste annehmen, wie viele Themendateien ein Kontext liest und wie viele Runden das hinzufügt. Eine Woche nach der Aufteilung in [Beispiel 1](#beispiel-1-die-erste-aufteilung-dieses-repository-november-2026) spielten wir die echte Arbeit dieser Woche in diesem Repository aus seinen lokalen Transcripts nach, ohne Modellaufruf. Jede Modelliteration zählt so, wie sie lief, mit dem Kern und den bis dahin gelesenen Themendateien in ihrem Kontext. Ihr gegenüber steht der Ein-Datei-Kern, der in jeder Iteration jede Themendatei trägt, zu dem Preis, den diese Iteration für ihren Prompt zahlte.

| | Eine Woche echter Arbeit (2026-11-22 bis 2026-11-29) |
|---|---|
| Kontexte, die die Wissensbasis tragen | 125: 34 Hauptsitzungen zwischen Komprimierungen, 82 Subagenten, 9 Workflow-Agenten |
| Modelliterationen | 5 339 |
| Ihre tatsächlichen Kosten, zu API-Preisen | $603.74, und $22.78 für den Advisor |
| Iterationen, die den Prompt in den Cache schrieben | 6.7% (3.4% in den zwei Tagen, die die Projektion nachspielte) |
| Von einer Hauptsitzung gelesene Themendateien | 2.5 im Durchschnitt, 1 im Median; keine in der Hälfte davon |
| Von einem Subagenten gelesene Themendateien | höchstens 1; keine in 34 von 91 |
| Runden, die nur Themendateien lasen | 29, 0.5% der Iterationen, $3.20 |
| **Nettoersparnis der Aufteilung** | **$122.61, 20.3% der tatsächlichen Kosten** (32.6% als Obergrenze, mit jeder Themendatei in ihrer heutigen Größe) |

- **Das Drei- bis Fünffache der Projektion,** die 4–6% ergab. Der Unterschied sind die Kaltstarts: neue Subagenten und ein über eine lange Pause abgelaufener Cache schrieben den ganzen Prompt doppelt so oft in den Cache wie in den zwei Tagen, die die Projektion nachspielte. Ein Schreiben kostet für dieselben Tokens das 25–40-Fache eines Lesens.
- **Es blieb bei wenigen Lesezugriffen.** Die Hälfte der Hauptsitzungen las keine Themendatei, und die Runden, die nur eine lasen, machten 0.5% der Arbeit aus. Keines der beiden Risiken, die die Projektion nannte, trat in einer ganzen Woche auf.
- **Der Anteil bewegt sich mit der Arbeit.** Nach sechs Tagen lag er bei 23.8%. Die lange Hauptunterhaltung des letzten Tages, bei mehreren hunderttausend Tokens Kontext, trug die Wissensbasis als kleinen Teil ihres Prompts, und vierzehn Übersetzungsagenten lasen je eine Themendatei.
- **Ihre Grenzen:** die Themendateien wuchsen während der Woche, und ihre Größe zu jedem Zeitpunkt ist auf einer Geraden zwischen drei gemessenen Punkten geschätzt; die Woche war nicht durchschnittlich (viele Subagenten, Live-Prüfungen, Übersetzungen); und sie misst die Kosten, nicht die Qualität, die Beispiel 4 gemessen hat.

### Die Bilanz des Optimierers

Der Skill `forge-kb-optimize` (0.2.0) baut die Lektion aus Beispiel 4 ein. Bevor er eine Aufteilung vorschlägt, schätzt er die Bilanz für eine Sitzung des Projekts:
- **Die Stichprobe:** die neuesten 30 Anfragen des Projekts, aus seinen lokalen Transcripts. Das Modell sagt, welche der geplanten Dateien jede Aufgabe lesen würde; eine Aufgabe, deren Text nichts über ihren Gegenstand sagt, wird ausgelassen. Ohne aufgezeichnete Arbeit schreibt das Modell selbst 15 typische Aufgaben.
- **Der Gewinn:** jede verschobene Datei spart ihre Tokens bei jeder Anfrage einer Sitzung, die sie nicht liest.
- **Die Kosten:** eine Sitzung, die sie liest, zahlt **4 zusätzliche Runden**, von denen jede den Kontext der Sitzung neu liest; und die Kartenzeile jeder neuen Datei wird in jede Sitzung geladen.
- **Die Regeln:** eine Datei, die die Hälfte der Aufgaben lesen würde, bleibt im Kern; kleine Dateien, die zusammen gelesen werden, werden zu einer.
- **Das Urteil:** eine Aufteilung wird ab einer Nettoersparnis von 10% dessen vorgeschlagen, was der Kern eine Sitzung kostet.

**Die Kalibrierung, kostenlos, an den Läufen aus Beispiel 4.** Jeder Lauf zählte als eine Aufgabe der Stichprobe, mit den Dateien, die er wirklich las:

| Zusätzliche Runden je Lesen | Dieses Repository | Das zweite Projekt |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: aufteilen** | **−4.7%: so lassen** |
| 6 | +52% | −26% |

- 4 ist die kleinste ganze Zahl, die beiden Projekten ihr gemessenes Vorzeichen gibt. Die Läufe selbst brauchten 1.8 und 2.9 zusätzliche Runden je Lesen.
- Mit den angewandten Regeln behielt das zweite Projekt seine zwei immer gelesenen Regeldateien im Kern und schlug keine Aufteilung vor. Die drei Coding-Aufgaben dieses Repositorys änderten alle das Panel, daher wurden drei Themendateien in jedem Lauf gelesen, und die Regeln hätten sie im Kern behalten.
- **Eine Stichprobe echter Arbeit zählt.** In den eigenen aufgezeichneten Sitzungen dieses Repositorys (24 davon) wurde keine Themendatei von mehr als 21% der Sitzungen gelesen. Drei Aufgaben, die alle denselben Bereich berühren, sind eine schlechte Stichprobe.

**Die Validierung** (Headless-Läufe, $3.23):

| Fall | Ergebnis |
|---|---|
| Der alte Ein-Datei-Kern dieses Repositorys (91 KB) | „aufteilen“, +49.6%: der Kern 89.5 → 10.3 KB, 8 neue Dateien; das Schreiben verschob 509 von 509 Zeilen wortwörtlich |
| Der ursprüngliche Kern des zweiten Projekts (50.8 KB) | „so lassen, wie es ist“, +6.2%: die Regeln, die jede Aufgabe braucht, blieben im Kern; der Rat ist, das Größenlimit zu erhöhen |
| Eine kleine, aufgeräumte Wissensbasis (2.9 KB) | nichts aufzuteilen; der volle Durchgang fand nichts zu beheben |
| Die aufgeteilte Wissensbasis dieses Repositorys | das Aufräumen behob die 4 veralteten Verweise der Prüfung mit 2 Änderungen; das Protokoll wurde exakt nachgespielt |

Vier kleine Fehler, die die Läufe zeigten, wurden behoben: ein Skript, das über das falsche Shell-Tool gestartet wurde, ein Subagent, der einen Shell-Befehl statt zu lesen versuchte, eine unklare Meldung bei einer leeren Liste von Änderungen und eine Liste, die die ersten 80 Zeichen einer langen Zeile zeigte, sodass eine Änderung in ihrer Mitte nicht zu sehen war.

**Themendateien über ihrem Größenlimit (0.2.1).** Beim zweiten Projekt war der Kern nach der Aufteilung in Ordnung, aber seine Themendateien waren auf 1.7 MB gewachsen, 14 davon über ihrem Größenlimit von 25 KB, und keine Schaltfläche fasste sie an. Der Optimierer teilt jetzt auch diese auf, eine Ebene tief und nach Abschnitten, wie es eine Sitzung zuvor auf Wunsch des Nutzers von Hand getan hatte. Was das Projekt sowie seine Validierung und Live-Prüfung an einer Kopie von vor dieser Aufteilung von Hand zeigten:
- **Der Platz im Kern zählt.** Auf der Kopie behielt der erste Plan jede Verschiebung der Aufteilung von Hand und ging viel weiter: 62 neue Dateien, deren Kartensätze den Kern über sein Größenlimit gebracht hätten. Vier seiner Punkte wurden geschrieben. Seitdem erfährt das Modell, wie viel Platz der Kern hat, und der nächste Plan schlug 7 neue Dateien vor: der Kern wuchs von 19.1 auf 19.6 KB, innerhalb seines Limits von 20 KB. Von 13 Dateien über dem Limit teilte er 5 auf und ließ 8 ganz, jede mit ihrem Grund (ein Abschnitt ohne Unterabschnitt oder von keiner aufgezeichneten Sitzung gelesen).
- **Die Aufteilung einer Themendatei bringt an Tokens wenig.** Eine Themendatei wird nur bezahlt, wenn eine Aufgabe sie liest. Jede der 5 Aufteilungen wurde als kleiner Verlust geschätzt, zwischen 8k und 128k Tokens je Sitzung ($0.00–0.03), und wurde allein wegen des Größenlimits vorgeschlagen. Das Größenlimit hat trotzdem einen Grund: das Read-Tool von Claude Code gibt auf einmal etwa 25k Tokens zurück, sodass eine größere Datei nie ganz gelesen wird.
- **Die Prüfung drehte sich im Kreis.** Auf dem Projekt zählte sie nach der Aufteilung von Hand 67 Wiederholungen: 42 waren Überschriften, die eine Aufteilung bewusst an ihrem Platz lässt, 4 die Kopfzeilen der neuen Dateien, 1 der Zeiger eines verschobenen Abschnitts, 19 Einträge derselben Form, die das Aufräumen schon zweimal behalten hatte, und 1 eine echte Wiederholung, bewusst behalten. Die Prüfung lässt Überschriften und Kopfzeilen jetzt heraus, und ein Fund, den das Aufräumen behält, wird festgehalten und bleibt aus dem Urteil heraus, bis sich sein Text ändert. Auf der Kopie kam das Urteil nach den Korrekturen mit einem Aufräumen zur Ruhe.
- **Eine Runde, nicht zwei.** Der erste Live-Plan ließ nach seiner Aufteilung 5 Dateien über dem Limit, sodass die nächste Prüfung einen weiteren Plan verlangte. Eine Aufteilung, die eine Datei über dem Limit lässt, muss jetzt entweder weiter teilen oder sagen, warum diese Datei ganz bleibt, und eine Aufteilung, die der Nutzer auslässt, wird als ganz gelassen festgehalten.
- **Die Kosten:** die Validierung an einer Kopie, $11.21 in Headless-Läufen; die Live-Prüfung etwa $5.

### Grenzen dieses Experiments

- **Ein Modell.** Die Prüfung stellte kurze Fragen; der Verhaltenstest (Beispiel 4) gab echte Coding-Aufgaben, aber nur 2 oder 3 Aufgaben je Projekt, jeder Lauf zweimal je Aufbau.
- **Die Prüfung lief nur am ersten Repository.** Das zweite Projekt wurde maschinell und von einem unabhängigen Modelldurchgang geprüft und nahm am Verhaltenstest teil.
- **Phase 2 lief** sorgfältig, an der aufgeteilten Wissensbasis des ersten Repositorys und an einer Themendatei des zweiten Projekts.
- **Die Ersparnisschätzung ist eine Projektion vergangener Arbeit,** keine Messung von Arbeit mit dem neuen Aufbau.
- **Der Bewerter ist selbst ein Modell.**
- **Die Bilanz des Optimierers ist an zwei Projekten kalibriert** und einer Handvoll Läufe. Nach einer Aufteilung misst der Abschnitt „Topic file reads“ der Prüfung die tatsächlichen Lesezugriffe.
- **Als Nächstes:** echte Arbeitssitzungen mit dem neuen Aufbau, gemessen aus den lokalen Transcripts.

### Wohin die Daten gehen

- **Alles läuft auf deinem Rechner,** über dein eigenes Claude Code. Die Modellaufrufe sind die, die Claude Code für dich macht; der Mod sendet sonst nichts irgendwohin.
- **Die Ersparnisschätzung** liest nur die lokalen Transcripts von Claude Code für das Projekt und macht keinen Modellaufruf.
- **Die Sicherungen, Inventare, Berichte, Schätzungen und Prüfungsergebnisse** bleiben im Projekt (`AI/.kb/`).
- **Nichts wird committet oder gepusht** von dem Verfahren.
- **Dasselbe gilt für die Skills des Mods** (siehe [PRIVACY.md](../PRIVACY.md)).

## Token-Diät

### Das Problem

Jede Anfrage trägt die Tools der Sitzung mit, nicht nur die Unterhaltung: die Beschreibungen der eingebauten Tools, eine Zeile für jedes Tool, das bei Bedarf geladen werden kann (die Tools der meisten MCP-Server), die Anweisungen der MCP-Server, die Liste der Skills, die eigenen Agenten. Der Prompt-Cache macht das nach der ersten Anfrage günstig, nicht kostenlos: es wird bei jeder Anfrage aus dem Cache gelesen, jedes Mal neu geschrieben, wenn eine Sitzung oder ein Agent startet oder der Cache abläuft, und jeder Subagent trägt seine eigene Kopie. In einem bestimmten Projekt wird vieles davon nie genutzt.

### Was wir zuerst gemessen haben

Die lokalen Transcripts von Claude Code halten neben der Unterhaltung die Gestalt jeder Anfrage fest: ihre System-Blöcke, ihre vollständige Tool-Liste und die Listen, die sie anhängt. So lässt sich, was ein Projekt mitträgt und was es nutzt, kostenlos messen, ohne Anfrage an die API.

Im Repository, das wir gemessen haben (30 interaktive Sitzungen über zehn Tage, etwa 12 900 Anfragen), trug die neueste Anfrage:

| Was jede Anfrage mitträgt | Größe | In diesen Sitzungen nie genutzt |
|---|---|---|
| Die Schemas der Tools (21) | ~24.2k Tokens | 4 eingebaute Tools, ~3.6k Tokens |
| Die Liste der bei Bedarf geladenen Tools (366 Namen) | ~3.9k Tokens | 15 ganze MCP-Server, etwa 110 Tools, ~1.2k Tokens |
| Die Anweisungen der MCP-Server (5) | ~2.2k Tokens | alle |
| Die Liste der Skills (47) | ~6.1k Tokens | 42 davon |
| Die Liste der eigenen Agenten (7) | ~1.1k Tokens | die meisten |

Etwa 4.8k Tokens pro Anfrage ließen sich sicher weglassen (die ungenutzten eingebauten Tools und die Zeilen der ungenutzten Server), mit den Anweisungen der Server etwa 7k. Bei etwa 9 000 Anfragen pro Woche und dem Lesepreis des Caches des genutzten Modells sind das grob $9–13 pro Woche, plus ein Cache-Schreibvorgang pro Sitzung. Es ist eine Untergrenze: Subagenten tragen dieselben Tools.

Dieselben Transcripts zeigen, wie oft ein Agent festhing: über 142 interaktive Sitzungen in 24 Projekten auf demselben Rechner ergab ein Nachspielen unserer Schleifenregel **0.28 „scheint festzustecken“-Fenster je 10 Sitzungen**. Von den vier waren drei echt (derselbe MCP-Timeout vier- oder fünfmal), eines ein Grenzfall. Und es fand fast keine Umgebungsfakten, die zu lernen sich lohnte (ein fehlendes Programm und die Form, die funktioniert): kein einziges wurde in drei Sitzungen bestätigt. Die Stichprobe ist die Arbeit eines sorgfältigen Menschen, meist mit einem großen Modell; andere sehen womöglich von beidem mehr.

Also legten wir vor dem Bauen Entscheidungszahlen fest: das Schleifenzeichen würde erst ab einem festgefahrenen Fenster je 10 Sitzungen einen Ton und eine Benachrichtigung bekommen, und Umgebungsfakten würden nur gebaut, wenn sie sich in einem Drittel der Projekte mit fünf oder mehr Sitzungen bildeten. Beides traf nicht zu: nur der Zähler des Schleifenzeichens wurde gebaut, und die Fakten warten.

### Was das Weglassen eines Tools mit dem Cache macht

Wir prüften es mit Headless-Läufen auf einem kleinen Modell, insgesamt etwa $0.04:

- **Ein Mod kann ein Tool aus der Sitzung nehmen** (sein Hook `tool.list`): die nächste Anfrage trägt 3 Schemas weniger oder, bei einem MCP-Server, die Zeilen seiner Tools in der Liste auf Abruf (92 Namen statt 111). Die Anweisungen der Server bleiben: sie lassen sich nur messen.
- **Eine laufende Unterhaltung behält die Tools, die sie schon deklariert hat,** bis zu ihrer nächsten Komprimierung, und ihr Cache hält. Tools, die nur aufgelistet waren, verlassen die Liste in der nächsten Runde, mit einem kurzen, an die Unterhaltung angehängten Hinweis, nicht einem Umschreiben.
- **Eine fortgesetzte Unterhaltung schreibt ihren Cache** ebenfalls nicht neu.
- **Eine Zeile der Liste auf Abruf kostet 10–11 Tokens** (40–45 Zeichen).

Deshalb werden die Tools nur auf einen Druck weggelassen, und die Seite sagt, dass die Änderung ab der nächsten Sitzung oder Komprimierung gilt.

### Wann ein Tool vorgeschlagen wird

Ein Tool wird nur vorgeschlagen, wenn seit seiner letzten Nutzung mindestens 10 interaktive Sitzungen über mindestens 14 Tage ohne es auskamen; ein seltenes Tool, das schmerzlich zu vermissen ist, verlangt das Dreifache. Die Arbeitsfläche, die eigenen Tools des Menschen und das Web werden nie vorgeschlagen.

**Eine Lektion beim Bauen:** die Messung behält die neuesten 30 Sitzungen, und ein geschäftiges Projekt füllt 30 Sitzungen in etwa einer Woche (zehn Tage in unserem Repository, acht in einem anderen). Also ließen sich „14 Tage“ nie erreichen, und nichts wäre je vorgeschlagen worden. Der ganze Verlauf ist zu groß, um ihn immer wieder zu lesen (mehrere hundert Megabyte bis einige Gigabyte an Transcripts je Projekt). Die Lösung führt stattdessen ein kleines Register: jede gelesene Sitzung nach ihrem Tag und den letzten Nutzungstag jedes Tools, für 60 Tage. Es wird vom selben inkrementellen Lesen gefüllt und lässt die Belege mehr Tage umfassen als das Fenster. Bei einer frischen Installation kommt der erste Vorschlag, wenn sich zwei Wochen Verlauf gesammelt haben.

**Was wir live sahen:**

- Die Messung las 362 MB an Transcripts in etwa zwei Sekunden; das nächste Lesen, ohne Neues, war sofort fertig.
- Ein weggelassenes Tool verschwand aus der Tool-Liste einer neuen Sitzung: das Log der Engine sagte `6 removed`, und die Zahl der MCP-Tools in der Kontextaufschlüsselung sank um die fünf Tools des weggelassenen Servers.
- Ein Schalter wirkt sofort: bei weggelassenen Tools fragt ein Start oder Neuladen des Mods die Engine erneut nach den Tools der Sitzung; die Zahl sprang zwischen den beiden Werten hin und her, während der Schalter betätigt wurde.
- Zwei Verhaltensweisen der Engine prägten den Code: die Engine fragt die Tool-Liste höchstens einmal je Runde ab, daher kehrt ein Tool, das gleich nach dem Weglassen zurückgeholt wird, erst in der nächsten Runde zurück; und das eigene Lesen der Tool-Liste durch einen Mod überspringt den eigenen Hook des Mods, daher lässt die Messung das Weggelassene aus ihrer eigenen Aufzeichnung weg.

### Belege für Regeln der Wissensbasis

Das Lernen der Wissensbasis kann nun einer Regel zu einem Befehl oder zur Umgebung einen Detektor geben: Muster auf den Shell-Befehlen und ihrer Ausgabe dafür, wann die Regel zählt, wann sie galt und wann nicht. Das Skript des Lernens übernimmt einen Detektor nur, wo er in mindestens zwei Sitzungen des Projekts galt, und die Prüfung zählt jeden in den neuesten 30 interaktiven Sitzungen (siehe [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.de.md#belege-für-regeln)).

Eine bezahlte Validierung an einem kleinen Projekt mit einer Falle ($0.76 insgesamt, November 2026): zwei Sitzungen auf einem kleinen Modell führten die Tests mit einem Befehl aus, der dort fehlschlägt, und fanden die Form, die funktioniert; das Lernen schrieb auf einem großen Modell den Eintrag mit seinem Beleg und einem Detektor, und das Skript übernahm ihn auf vier Sitzungen. Die erste Formulierung des Skills machte das „contradicted“-Muster des Detektors zu genau dem Fehler, der die Regel lehrte, was sie bestätigt; die Formulierung wurde korrigiert, und ein Wiederholungslauf ergab einen korrekten Detektor. Als die Sitzungen auf keine Falle trafen, schrieb das Lernen nichts, wie seine Messlatte es sagt.

### Was sie nicht tut

Sie ruft kein Modell auf, ändert nichts ohne einen Druck, fasst die Tools einer laufenden Unterhaltung nie an, schreibt keine Datei dafür und stoppt nie einen Agenten. Was sie liest und behält, steht in [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Komprimierung ab einer Schwelle

### Das Problem

Jede Anfrage liest die ganze Unterhaltung aus dem Prompt-Cache. Pro Token ist das günstig, wird aber bei jeder Anfrage erneut bezahlt, sodass eine lange Unterhaltung mit jeder Runde mehr kostet. Eine Komprimierung ersetzt die Unterhaltung durch eine Zusammenfassung, und jede Anfrage danach trägt weniger mit. Claude Code komprimiert selbst nur nahe am Limit des Fensters (bei 93–97% in unseren Transcripts) oder nach etwa einer Stunde Leerlauf. Bei einem 1M-Fenster kann eine Unterhaltung lange vorher mehrere hunderttausend Tokens mittragen.

Auch eine Komprimierung hat ihren Preis: einen Zusammenfassungsaufruf, eine neue Basis, die in den Cache geschrieben wird, eine Wartezeit (83 Sekunden im Median) und Details, die verloren gehen, sodass Claude womöglich Dateien erneut liest. Die Frage war, ob sich früheres Komprimieren lohnt, und ab welchem Punkt.

### Was wir zuerst gemessen haben

Die lokalen Transcripts von Claude Code halten den Verbrauch jeder Anfrage fest, und jede Komprimierung mit den Tokens davor und danach. So ließ sich die Regel kostenlos nachspielen, bevor irgendetwas gebaut wurde:

- **Das Nachspielen:** jede Hauptunterhaltung, Anfrage für Anfrage, mit der Regel am Ende jeder Runde geprüft. Die eigenen Komprimierungen von Claude Code bleiben, wo sie waren, als echte Rücksetzungen.
- **Der Preis einer eingefügten Komprimierung:** das Lesen des Kontexts zum Lesepreis des Caches, eine Zusammenfassung von der Größe des Medians der echten Komprimierungen (25k Tokens) zum Ausgabepreis und das Schreiben der neuen Basis in den Cache.
- **Die Basis**, was eine Anfrage direkt nach einer Komprimierung mitträgt (meist die Tools und die Anweisungen): der Median der Basen, die nach echten Komprimierungen zu sehen waren, mindestens die kleinste Anfrage der Sitzung plus die Zusammenfassung. Das ist die vorsichtige Wahl; nur Letzteres zu zählen, änderte das Ergebnis um weniger als einen Prozentpunkt.
- **Die Ersparnis:** jede spätere Anfrage bezahlt nicht für die Tokens, die die Komprimierung herausnahm, zu dem Preis, den sie tatsächlich für sie bezahlte (Cache-Lesen, Cache-Schreiben oder Eingabe), und die Aufrufe des Advisors ebenso, bis zu ihrer eigenen Eingabe.

**Das Repository, das wir gemessen haben** (60 Tage: 29 Hauptunterhaltungen, 6 362 Anfragen, $961 zu API-Preisen mit dem Advisor; 26 echte Komprimierungen):

| Schwelle | Neue Komprimierungen | Ihr Preis | Ersparnis (Anfragen + Advisor) | **Netto** | Anteil an den Kosten | Zusätzliche Wartezeit |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Alle Projekte auf demselben Rechner** (131 Hauptunterhaltungen, 80 davon auf einem 1M-Fenster, 78 778 Anfragen, $11 811 zu API-Preisen; 252 echte Komprimierungen, 231 davon die eigenen von Claude Code), mit einer Schutzgrenze von 200k Tokens:

| Schwelle | Neue Komprimierungen | **Netto** | Anteil an den Kosten | Zusätzliche Wartezeit |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Wir legten die Entscheidungszahl vor dem Nachspielen fest: die Funktion würde nur gebaut, wenn eine Schwelle zwischen 30% und 60% mehr als 10% der Kosten der Hauptunterhaltungen sparte. Alle taten es. Unter 40% wächst die Ersparnis kaum noch, während die Komprimierungen und das Warten zunehmen; 50% bleibt der Standard.

**Was das Nachspielen nicht sieht:** die nach einer Komprimierung erneut gelesenen Dateien, die verlorenen Details und die Qualität der Antworten. Auch nicht das Warten auf arbeitende Subagenten, das nur die Zahl der Komprimierungen senkt. Die Zahlen sind also eine Obergrenze für das Geld und sagen nichts über die Qualität. Deshalb kam das Panel zuerst mit einem Hinweis als Standard heraus (0.2.0); seit 0.2.1 komprimiert es standardmäßig selbst, und ein Schalter bringt den Hinweis zurück.

### Die Regel

- **Die Schwelle:** ein Anteil des Kontextfensters, standardmäßig 50%, von 20% bis 90% in Schritten von 5, oder aus.
- **Die Schutzgrenze:** der Kontext muss außerdem seit der letzten Basis um 200k Tokens gewachsen sein. Die Basis lag im Nachspielen bei 67–139k Tokens, 7–14% eines 1M-Fensters, aber 35–70% eines 200k-Fensters, sodass eine niedrige Schwelle ohne die Schutzgrenze ein 200k-Fenster nach jeder Runde komprimieren würde. Mit ihr erfüllt ein 200k-Fenster die Bedingung fast nie, und dort genügt die eigene Komprimierung von Claude Code. Bei einem 1M-Fenster spielt die Schutzgrenze über 30% selten eine Rolle.
- **Nie über 90%:** dort kommt die eigene Komprimierung von Claude Code zuerst.
- **Nur am Ende einer Runde, gemessen:** nicht, solange ein Subagent oder ein Workflow-Lauf arbeitet (sein Ergebnis käme in eine schon zusammengefasste Unterhaltung), nicht, solange eine Komprimierung wartet oder läuft, und nicht innerhalb von 10 Minuten nach der letzten.
- **Standardmäßig selbst (seit 0.2.1):** der Mod führt `/compact` selbst aus, ohne Ton oder Toast. Mit ausgeschaltetem automatischem Schalter ein Hinweis: das `▾` der Kopfzeile pulsiert, die Seite des Kontexts sagt, was Komprimieren jetzt pro Anfrage spart (die Tokens über der Basis zum Lesepreis des Caches), und ein Ton und ein Toast kommen einmal je Zyklus.
- **Zwei Profile:** die globalen Optionen oder die eigenen der Sitzung, die seit 0.2.1 standardmäßig gelten. Eine Sitzung behält bei ihrem Start eine Kopie von beiden, sodass eine Änderung in einer anderen Sitzung nur neue Sitzungen erreicht, und ein `/resume` macht mit dem weiter, was die Sitzung hatte.

### Was die Live-Prüfung zeigte

Eine Live-Prüfung auf einem 1M-Fenster kostete insgesamt etwa $4.70, das meiste davon, um den Kontext zu füllen:

- **Eine frische Sitzung** startete bei 77.8k Tokens (8%), ihre Basis war also 77.8k, und unter etwa 28% (Basis + 200k) konnte kein Hinweis kommen, egal bei welcher Schwelle.
- **Das Füllen des Kontexts** durch das Lesen von drei großen Quelldateien brachte ihn auf 452k Tokens, für $3.42. Wir hatten etwa 220k Tokens und $2–2.50 geschätzt: das Lese-Tool nummeriert jede Zeile, und der Text der Übersetzungsdateien ist dicht an Tokens, also wurden es 374k.
- **Der Hinweis** kam am Ende der nächsten Runde, bei 45% mit einer Schwelle von 40%: ein Toast, dass Komprimieren etwa $0.07 pro Anfrage sparte (374k Tokens über der Basis zu $0.20 je Million), der Ton, das pulsierende `▾` und die gelbe Zeile auf der Seite. Die Runde danach wiederholte weder den Toast noch den Ton.
- **Die Komprimierung von selbst** lief am Ende der nächsten Runde, sobald der Schalter an war: 452 567 Tokens herunter auf 17 005 in 48 Sekunden, für etwa $0.41. Die nächste Anfrage maß die neue Basis, 78.1k.

Vier Dinge, die sie uns lehrte, jedes vor der Veröffentlichung behoben:

- **Der Mod entscheidet nur am Ende einer Runde**, wo eine frische Messung hereinkommt und Claude untätig ist. Das Einschalten des automatischen Modus tat nichts, bis die nächste Antwort endete, was wie ein Fehler aussah. Die Zeile `Nächste` der Seite sagt jetzt, was kommt, sobald der Kontext über dem Punkt ist (`am Rundenende: Komprimierung`, `am Rundenende: Hinweis` oder `erreicht`, sobald der Hinweis kam), nicht nur, wo der Punkt liegt.
- **Zwischen einer Komprimierung und der nächsten Anfrage** gibt es noch keine Basis. Die Seite sagte `noch keine`, was sich wie ein Fehler las; jetzt sagt sie `wird bei der nächsten Anfrage gemessen`.
- **Das `~` des Kontexts** (eine Schätzung, bis eine Anfrage ihn misst) ging verloren, als die Kontextzeile auf die Seite wanderte, sodass die Seite die Schätzung als Messung zeigte; es ist zurück.
- **Der Ton des Hinweises** folgte der globalen Option statt dem geltenden Profil, sodass das eigene Profil einer Sitzung ihn nicht stummschalten konnte; jetzt folgt er dem Profil, wie es der Toast schon tat.

### Was sie nicht tut

Sie liest keine Datei und macht keinen Netzwerkaufruf. Ohne den automatischen Schalter führt sie nichts aus: die Komprimierung bestätigst du. Mit ihm führt sie `/compact` wie getippt aus, nur am Ende einer Runde, und nie, solange ein Agent arbeitet.

## Delegationshinweise: Modell und Effort für Teilaufgaben

> **Forschung, abgeschlossen.** Nichts ist gebaut. Drei Schritte des Plans unten sind gelaufen: der Träger-Test ([Was der Träger-Test zeigte](#was-der-träger-test-zeigte)), die Leiter aus Modell und Effort ([Was die Leiter zeigte](#was-die-leiter-zeigte)) und der A/B-Test an realistischen Aufgaben ([Was der A/B-Test zeigte](#was-der-ab-test-zeigte)). Der A/B-Test fand keine Ersparnis, daher läuft der letzte Schritt nicht.

### Die Idee

Wenn sich eine Anfrage aufteilen lässt, könnte das Modell Teile davon an Subagenten übergeben und jedem Teil ein Modell und einen Effort geben, die dazu passen. Eine Suche durch Dateien oder eine Datenbank braucht nicht das leistungsfähigste Modell mit seinem höchsten Effort.

Der Hinweis würde das Modell auf einem von drei Wegen erreichen (siehe unten):
- mit der Anfrage, als kurze Notiz, die der Mod hinzufügt;
- in den Anweisungen des Projekts;
- oder der Mod wendet ihn selbst an, nach der Art des Agenten.

Das ist das schlanke Gegenstück zu einem „alles parallel“-Modus:
- er gilt nur, wenn Aufteilen sinnvoll ist;
- er nutzt wenige Agenten;
- jeder Agent bekommt die günstigste Einstellung, die seinen Teil noch gut erledigt.

### Wohin das Geld geht

Die Zahlen stammen aus den lokalen Claude-Code-Logs dieses Repositorys, zu API-Preisen, vor jeder Änderung:
- **Etwa 80% der Kosten entfielen auf die Hauptunterhaltung** und etwa 20% auf die Subagenten.
- **Mehr als die Hälfte aller Kosten war das erneute Lesen des Kontexts aus dem Prompt-Cache.** Das Schreiben in den Cache war etwa ein Viertel. Die gesamte Ausgabe, das Denken eingeschlossen, war etwa ein Fünftel.
- **Das Denken der Subagenten machte etwa 4% der Kosten aus.**
- **Das Modell wählte nie von selbst ein Modell oder einen Effort für einen Subagenten.** Jeder Subagent erbte das Hauptmodell und den Effort der Sitzung.

Was das für die möglichen Gewinne heißt:
- **Den Effort der Subagenten zu senken hat allein eine kleine Obergrenze.** Eine größere nur, wenn es auch Runden und Lesen kürzt, und das wissen wir noch nicht.
- **Ein günstigeres Modell für Such- und Recherche-Subagenten hat eine größere Obergrenze.** Die Tokens eines kleinen Modells kosten einen Bruchteil derer eines großen.
- **Delegation, die den Hauptkontext klein hält, zielt auf den größten Block,** ist aber eine Hypothese, kein Befund. Delegieren kostet auch etwas: jeder Subagent startet kalt, mit dem System-Prompt und den Projektanweisungen.

### Drei Wege, den Hinweis zu tragen

1. **Eine Zeile in der Anweisungsdatei des Projekts.**
   - Die Tool-Anweisungen von Claude Code lassen das Modell den Effort eines Subagenten nur setzen, wenn der Nutzer, die Projektanweisungen oder ein Skill es verlangen, also ist das eine akzeptierte Quelle.
   - Andere Tools, die `AGENTS.md` lesen, sehen sie ebenfalls.
2. **Eine kurze Notiz, die der Mod an einen vom Menschen getippten Prompt hängt.** Sie wird nie an die eigenen Nachrichten der Engine gehängt und bleibt in der Unterhaltung, daher werden auch ihre eigenen Kosten gemessen.
3. **Routing durch den Mod selbst, nach Agententyp, ohne Prompt:** zum Beispiel Suchagenten auf einem kleineren Modell. Es hängt nicht vom Urteil des Modells ab.

Ein Workflow wird nur gestartet, wenn der Nutzer in eigenen Worten um einen bittet. Ein Hinweis kann das Modell höchstens dazu bringen, einen anzubieten.

### Was wir messen werden

**Hypothesen:**
- Suchaufgaben auf einem kleineren Modell oder mit niedrigerem Effort werden ebenso korrekt beantwortet, bei viel geringeren Gesamtkosten.
- Die drei Träger unterscheiden sich darin, wie oft das Modell ein Modell oder einen Effort setzt, wo es soll, und sie belässt, wo es nicht soll.
- Mit dem Hinweis delegiert das Modell teilungsfreundliche Aufgaben und nicht die anderen, ohne die Gesamtkosten zu erhöhen.
- Delegation lässt den Hauptkontext langsamer wachsen.
- Die Qualität sinkt nicht.

**Schritte:**
1. **Ein Träger-Test** (erledigt, siehe unten): setzt das Modell bei jedem Träger ein Modell oder einen Effort? Dieser Schritt braucht keine Bewertung.
   - Er vergleicht auch einen Hinweis bei jedem Prompt mit einem Hinweis einmal je Sitzung.
   - Er prüft, ob eine im Voraus im Panel erteilte Erlaubnis genügt, um einen Workflow zu starten.
2. **Die Wirkung der Komprimierung** (nach Schritt 1 fallengelassen): folgt das Modell einem Hinweis noch, nachdem die Unterhaltung komprimiert wurde? Wenn nicht, könnte der Mod den Hinweis nach einer Komprimierung wiederholen.
3. **Eine Leiter aus Modell und Effort** (erledigt, siehe unten):
   - mehrere Modelle und Effort-Stufen gegen eine Basislinie bei Suchaufgaben;
   - der Effort der Hauptunterhaltung bei einfachen Aufgaben.
4. **Ein A/B-Test an realistischen Aufgaben** (erledigt, siehe unten): teilungsfreundlich und nicht, mit und ohne den Hinweis.
5. **Echte Arbeit** mit eingeschalteter Option (nach Schritt 4 fallengelassen: es gibt keine Option).

**Regeln für jeden Schritt:**
- Die Gesamtkosten je Aufgabe zählen (Runden und Lesen eingeschlossen), nicht allein die Denk-Tokens.
- Die Korrektheit wird blind bewertet, und jeder Fall läuft zweimal.
- Jeder Schritt hat eine Stoppregel, und sein Budget wird vor dem Lauf genehmigt.
- Die Tests laufen in einer Sandbox-Kopie ohne Remote und ohne MCP-Server.

Nichts wird ausgeliefert, wenn die Messungen nicht einen Gewinn ohne Qualitätsverlust zeigen. Wird es ausgeliefert, dann als Option, standardmäßig aus. Eine Kostenansicht je Modell gehört nicht dazu.

### Was der Träger-Test zeigte

**Wie er lief.**
- In einer Kopie dieses Repositorys ohne Remote und ohne MCP-Server, über die Kommandozeile von Claude Code (`claude -p`), auf dem größten Modell bei seiner hohen Effort-Einstellung, mit schreibgeschützten Tools.
- Der Hinweis war ein kurzer Absatz: unabhängige Nachschlagen über mehrere Dateien auf Subagenten verteilen; einfache Suche und Lesen auf dem kleinen Modell bei niedrigem Effort; Code beurteilen oder ändern auf dem mittleren Modell bei mittlerem Effort; das große Modell für schweres Schlussfolgern; eine Aufgabe, die sich nicht aufteilen lässt, selbst erledigen.
- Vier Aufbauten:
  - kein Hinweis;
  - der Hinweis als Zeile in der Anweisungsdatei des Projekts;
  - der Hinweis an jeden vom Menschen getippten Prompt gehängt;
  - der Hinweis einmal je Sitzung angehängt.
- Zwei Arten von Aufgaben:
  - kleine in Sitzungen mit sechs Prompts: drei Suchen über Dateien, drei Fragen zu einer Datei;
  - drei große Aufgaben, die sich gut nach Dateien aufteilen lassen, jede in einer eigenen Sitzung, mit und ohne den Hinweis, zweimal. Sie waren: jede exportierte Funktion im Quellordner auflisten, abbilden, was jede Testdatei abdeckt, und 21 Übersetzungsdateien auf fehlende Schlüssel prüfen.
- Eine im Voraus erteilte Erlaubnis, einen Workflow zu starten, wurde an der Übersetzungsaufgabe versucht.
- **34 Aufrufe, $12.73 zu API-Preisen.**

| Aufbau | Aufrufe | Aufrufe, die delegierten | Subagenten | Modell und Effort gesetzt | Kosten |
|---|---|---|---|---|---|
| kleine Aufgaben, alle vier Aufbauten | 20 | 0 | 0 | – | $4.00 |
| große Aufgaben, kein Hinweis | 6 | 0 | 0 | – | $3.39 |
| große Aufgaben, Hinweis bei jedem Prompt | 6 | 2 | 9 | 9 von 9 | $3.15 |
| Übersetzungsaufgabe, Workflow im Voraus erlaubt | 2 | 2 | 2 | 2 von 2 | $2.20 |

**Was wir fanden.**
- **Wenn das Modell delegierte, folgte es immer dem Hinweis.** Alle 11 Subagenten wurden mit dem kleinen Modell und niedrigem Effort gestartet, wie der Hinweis es sagte. In den früheren Logs setzte kein einziger von 346 Subagenten-Aufrufen ein Modell oder einen Effort.
- **Es delegierte selten.**
  - Bei den kleinen Aufgaben nie. Das ist ein faires Urteil: einige Suchen beantworteten sie.
  - Bei den großen Aufgaben delegierte es 2 von 6 Mal, und nicht bei derselben Aufgabe: der erste Lauf teilte die Funktionsliste auf, der zweite die Übersetzungsprüfung.
- **Delegieren kostete hier mehr, nicht weniger.** Die zwei delegierten Aufrufe waren 4% und 22% teurer als dieselbe Aufgabe ohne den Hinweis (der Durchschnitt zweier Läufe) und langsamer.
  - Ein eingebauter Suchagent läuft schon auf dem kleinen Modell, daher änderte das Setzen nichts.
  - Jeder Subagent startet kalt, und das kostete mehr, als der kleinere Hauptkontext sparte.
- **Die Wirkung des Hinweises auf die Kosten lag im Rauschen.**
  - Der erste Lauf der großen Aufgaben war mit dem Hinweis 27% billiger, die Wiederholung 17% teurer; beide zusammen 7% billiger.
  - Derselbe Aufbau schwankte zwischen zwei Läufen um 25–40%.
- **Ein im Voraus erlaubter Workflow wurde nie gestartet.** Das Modell startete stattdessen einen einzelnen Subagenten. Der Standard bleibt also ein Angebot: das Modell darf einen Workflow vorschlagen, und der Mensch startet ihn.
- **Die Antworten stimmten überein** in jedem Paar. Die Korrektheit wurde in diesem Schritt nicht bewertet.

**Was es bedeutet.**
- Ein Hinweis trägt tatsächlich ein Modell und einen Effort zu den Subagenten, was vorher nichts tat.
- Bei Aufgaben, die in einen Prompt passen, senkte er die Kosten nicht. Ein kleinerer Hauptkontext kann sich nur in einer langen Sitzung auszahlen.
- Das ist die Frage für den A/B-Test an realistischen Aufgaben (Schritt 4). Der Komprimierungsschritt (Schritt 2) wurde fallengelassen: bei so seltener Delegation ließe sich ein verblassender Hinweis nicht messen.

**Fehler.**
- **Die Kostenzählung.** Unser Test-Runner zählte zuerst die Kosten jedes fortgesetzten Aufrufs wie gemeldet. Diese Zahl ist die laufende Summe der Sitzung, daher wirkte das Budget bei $4 aufgebraucht, und der Runner hielt früh an. Ein Aufbau führte nur zwei seiner sechs kleinen Prompts aus. Behoben: jeder Aufruf zählt jetzt die Differenz.
- **Ein voreiliger Schluss.** Wir lasen die 27% des ersten Laufs als Trend; die Wiederholung zeigte, dass es Rauschen war.

### Was die Leiter zeigte

**Wie sie lief.**
- In derselben Sandbox-Kopie jede Frage in einer frischen Headless-Sitzung mit schreibgeschützten Tools, auf einem bestimmten Modell und Effort (`--model`, `--effort`). Die Modelle: Claude Haiku 5.5 (klein), Sonnet 5.5 (mittel) und Opus 5.5 (groß).
- 20 Suchfragen zu diesem Repository (wo eine Funktion steht, was ein Wert ist, was eine Liste enthält), jede mit einem gegen den Code geprüften Antwortschlüssel.
- 10 einfache Aufgaben der Hauptunterhaltung (der Wert einer Funktion für eine Eingabe, eine Zusammenfassung einer Datei, ein kleiner regulärer Ausdruck oder eine kleine Funktion).
- Jede Frage zweimal bei jeder Einstellung; die Antworten blind bewertet, alle Antworten einer Frage zusammen gemischt.
- **360 Läufe und 32 Bewertungen, etwa $12.40.**

| Suchfragen | Punktzahl | Kosten je Lauf | Zeit |
|---|---|---|---|
| Kleines Modell, niedriger Effort | 0.90 | $0.002 | 6 s |
| **Kleines Modell, mittlerer Effort** | **0.95** | **$0.002** | 6 s |
| Mittleres Modell, niedriger Effort | 0.95 | $0.024 | 6 s |
| Mittleres Modell, mittlerer Effort | 0.95 | $0.015 | 6 s |
| Großes Modell, niedriger Effort | 1.00 | $0.051 | 8 s |
| Großes Modell, mittlerer Effort | 1.00 | $0.043 | 10 s |
| Großes Modell, extrahoher Effort (die Basislinie) | 1.00 | $0.053 | 12 s |

Bei den einfachen Aufgaben der Hauptunterhaltung erreichte das große Modell 1.00 bei niedrigem, mittlerem und hohem Effort und 0.95 bei extrahohem, wo es einen echten Fehler machte. Mittel war am billigsten, 27% unter extrahoch.

**Was wir fanden.**
- **Unsere Messlatte ist die günstigste Einstellung innerhalb von 0.05 der Basislinie.** Für die Suche ist das das kleine Modell bei mittlerem Effort: 97% billiger und doppelt so schnell.
- **Wenn das kleine Modell falsch lag, lag es selbstsicher falsch.** Auf eine indirekte Frage (wo das Panel einen Befehl ausführt, als wäre er getippt) antwortete es zweimal, dass es das nie tue. Die Fehlgriffe des mittleren Modells waren Lücken, keine Irrtümer: eine fehlende Funktion, eine falsche Zahl. Wo ein selbstsicherer Fehler viel kostet, ist das mittlere Modell die sicherere Wahl, immer noch 55–73% billiger.
- **Der Effort machte beim großen Modell bei der Suche keinen Unterschied.** Niedrig und mittel waren so genau wie extrahoch, mit weniger Runden und weniger Zeit. Die Kostenunterschiede zwischen ihnen (4–18%) liegen im Rauschen: welche Einstellung zuerst läuft, zahlt für das Schreiben des Prompt-Caches.
- **Bei einfachen Aufgaben der Hauptunterhaltung half extrahoher Effort nicht.**

**Was es bedeutet.** Ein günstigeres Modell für Such-Subagenten und ein niedrigerer Effort hielten bei diesen Fragen die Qualität. Das ist das Argument für den nächsten Schritt, den A/B-Test an realistischen Aufgaben. Hält auch der, würde die Routing-Option des Mods mit diesen Einstellungen beginnen. Sie wäre standardmäßig aus, wie alles hier. Der A/B-Test fand keine Ersparnis: das Modell delegierte fast nie ([Was der A/B-Test zeigte](#was-der-ab-test-zeigte)).

**Fehler.**
- **Zwei Antwortschlüssel waren zu streng.** Sie bestraften die gründlicheren Antworten: einer nannte eine zweite Funktion, die zu Recht an der Entscheidung beteiligt ist, der andere listete auch einen im Code gehaltenen Standardwert auf. Bei der ersten Bewertung setzte das die Basislinie auf 0.93, unter das mittlere Modell. Wir prüften beide Schlüssel erneut gegen den Code, korrigierten sie (die alten bleiben erhalten) und bewerteten diese zwei Fragen für etwa $0.20 neu. Ein Schlüssel sollte keine andere richtige Antwort ausschließen; „falsch, wenn“ sollte nur einen echten Fehler nennen.

**Grenzen.** Ein kleines Repository, kurze Fragen, zwei Läufe je Einstellung. Die Kosten für das Starten eines Subagenten stecken nicht in diesen Zahlen; der Träger-Test hat sie gemessen.

### Was der A/B-Test zeigte

**Wie er lief.**
- Jede Sitzung in einer frischen Kopie dieses Repositorys mit seiner Wissensbasis, ohne Remote und ohne MCP-Server, über `claude -p`, auf dem großen Modell bei extrahohem Effort: der Einstellung, die diese Arbeit günstiger machen soll. Die Tools: Lesen, Schreiben, die Shell für die Tests und Subagenten; keine Workflows.
- Drei Arme:
  - **kein Hinweis und kein Routing** (die Basislinie);
  - **der Hinweis bei jedem vom Menschen getippten Prompt,** mit den Einstellungen der Leiter: Suche und Lesen auf dem kleinen Modell bei mittlerem Effort; Code beurteilen oder lesen, wo ein selbstsicherer Fehler viel kostet, auf dem mittleren Modell bei mittlerem Effort; eine Aufgabe, die sich nicht aufteilen lässt, in der Hauptunterhaltung erledigt;
  - **Routing durch den Mod, ohne Hinweis:** startet das Modell von sich aus einen Subagenten, setzt ein Test-Mod dessen Modell und Effort nach seinem Typ (Suchagenten: das kleine Modell, Universal-Agenten: das mittlere Modell, beide bei mittlerem Effort); andere Agenten erben.
- 10 Aufgaben, jede eine Sitzung mit zwei oder drei Prompts, nach den echten Anfragen dieses Repositorys geformt:
  - 5, die sich gut aufteilen lassen, Reviews quer durch den Code: wo der Mod einen Befehl oder einen Prozess ausführt und was passiert, wenn einer fehlschlägt; die Regeln der 24 Sprachen; was die Tools der Wissensbasis schreiben; was die Tests abdecken; die Farben und die Bewegung. Ihre Antworten wurden blind gegen Antwortschlüssel bewertet.
  - 5, die eine Sache ändern: einen Abschnitt der README verschieben, eine englische Beschriftung ändern, das Intervall des Tickers, einen Test hinzufügen, eine ungarische Beschriftung ändern. Nach jeder Sitzung prüfte ein Skript die Änderung, die Typprüfung und jeden Test.
- Jede Aufgabe zweimal in jedem Arm: **60 Sitzungen.** Die Arme wechselten sich ab, sodass der Prompt-Cache keinen begünstigte. Alle sechs Antworten auf eine Frage wurden zusammen bewertet, gemischt und mit Buchstaben gekennzeichnet: 17 Fragen hatten einen Schlüssel.
- **$44.88 für die Sitzungen und etwa $2.67 für die Bewertung, etwa $47.60 insgesamt,** unter einer harten Obergrenze von $80.

| Arm | Kosten | Je Sitzung | Gegenüber der Basislinie | Aufgaben billiger | Punktzahl | Subagenten | Hauptkontext auf dem Höchststand |
|---|---|---|---|---|---|---|---|
| Kein Hinweis, kein Routing | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Hinweis bei jedem Prompt | $15.14 | $0.76 | 4% teurer | 5 von 10 | 0.97 | 1 | 59k |
| Routing durch den Mod | $15.20 | $0.76 | 5% teurer | 4 von 10 | 0.97 | 0 | 59k |

Die Punktzahl zählt die blinden Bewertungen und die maschinellen Prüfungen zusammen; 1.00 heißt, alles ist richtig.

**Was wir fanden.**
- **Das Modell delegierte einmal in 60 Sitzungen.** Mit dem Hinweis startete es beim dritten Prompt des Reviews zu Farben und Bewegung einen Subagenten auf dem mittleren Modell bei mittlerem Effort, wie der Hinweis es sagte, für $0.18. Ohne den Hinweis delegierte es nie, daher hatte das Routing nichts zu routen.
- **Kein Arm war billiger.** Beide kosteten 4–5% mehr als die Basislinie, und jeder war nur bei 4 oder 5 der 10 Aufgaben billiger. Aufgabe für Aufgabe reichte der Unterschied von 23% billiger bis 33% teurer, in beide Richtungen in beiden Armen. Das ist die Streuung zwischen zwei Läufen, die der Träger-Test sah (25–40%), keine Wirkung des Arms.
- **Die Qualität hielt.** Jede maschinelle Prüfung bestand in allen 60 Sitzungen. Die blinden Bewertungen unterschieden sich zwischen den Armen um eine oder zwei unvollständige Antworten, was innerhalb der eigenen Inkonsistenz des Bewerters liegt (siehe Fehler).
- **Der Hauptkontext blieb klein,** auf dem Höchststand 58–59k Tokens in jedem Arm. Ob Delegieren den Kontext einer langen Sitzung kleiner hält, war nicht zu sehen: es gab weder einen großen Kontext noch Delegation.

**Was es bedeutet.**
- Nach unserer Stoppregel (insgesamt mindestens 10% billiger und bei mindestens 6 der 10 Aufgaben, die Punktzahl höchstens 0.05 niedriger, keine maschinelle Prüfung gebrochen) gewinnt weder der Hinweis noch das Routing. **Nichts wird gebaut,** und Schritt 5, echte Arbeit mit eingeschalteter Option, läuft nicht: es gibt keine Option zum Einschalten.
- Bei dieser Art von Arbeit entschied sich das große Modell, die Arbeit in seinem eigenen Kontext zu erledigen, und die Antworten zeigen, dass es damit recht hatte. Eine Ersparnis durch Delegation braucht Delegation, und ein kurzer Hinweis brachte sie nicht zustande.
- Der Befund der Leiter gilt weiter für alle, die bewusst delegieren: Such-Subagenten auf dem kleinen Modell bei mittlerem Effort antworteten fast so gut, zu einem Bruchteil der Kosten.

**Fehler.**
- **Das Format des Bewerters.** Vier der 17 Bewertungsaufrufe lieferten keine brauchbare Bewertung: der Bewerter antwortete in reinem Text statt in der verlangten Struktur und kennzeichnete die Antworten mit „Answer A“ statt „A“. Unser Runner las keines von beiden, daher stützte sich der erste Bericht auf 13 Fragen. Der Runner akzeptiert jetzt beides, und wir bewerteten die vier neu; die verschwendeten Aufrufe kosteten etwa $1.
- **Die Konsistenz des Bewerters.** Zwei Antworten auf dieselbe Frage, eine aus der Basislinie und eine mit dem Hinweis, machten denselben Ausrutscher: sie sagten, nichts schreibe `.gitignore`, während die Einrichtung dort eine Zeile hinzufügt. Die endgültige Bewertung markierte eine als unvollständig und ließ die andere bestehen; ein früherer Versuch, den wir verwarfen, hatte eine von ihnen durchfallen lassen. Ein Unterschied von einer oder zwei Antworten zwischen den Armen liegt innerhalb dieses Rauschens.
- **Die Aufteilung zwischen Hauptunterhaltung und Subagenten.** Ein Probelauf zeigte, dass ein Subagent, der im Vordergrund arbeitet, seine eigenen Nachrichten nicht immer ins Log der Sitzung schreibt, daher kann das Log allein die Subagenten zu niedrig zählen. Die Summe stimmte. Der Runner hält jetzt auch die Kosten je Modell fest, die Claude Code am Ende meldet.

**Grenzen.** Ein Repository, zehn Aufgaben, je zwei Läufe, ein Modell bei einem Effort. Sitzungen mit zwei oder drei Prompts sind keine langen; eine lange Sitzung oder größere Aufgaben delegieren vielleicht öfter (im Träger-Test delegierten große Aufgaben 2 von 6 Mal). Der Hinweis ging mit jedem Prompt; ein Hinweis einmal je Sitzung wurde nicht versucht, da schon dieser fast keine Delegation brachte.

