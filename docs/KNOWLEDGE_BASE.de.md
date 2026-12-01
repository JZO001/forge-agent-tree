# Wissensbasis

> **Neu in 0.2.0.** Vier Skills und eine Seite im Panel richten die Anweisungen ein, prüfen, erweitern und optimieren sie, die Claude Code in jede Sitzung eines Projekts lädt. Sie laufen nur, wenn du sie startest oder wenn du eine von zwei Optionen einschaltest, die standardmäßig aus sind. Was noch nicht gebaut ist, steht unter [Was noch fehlt](#was-noch-fehlt).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: die Wissensbasis, 1 Minute 19 Sekunden"></a><br>Ein Video von 1:19, mit englischem Kommentar.</p>

Claude Code lädt die Anweisungsdatei eines Projekts in jede Sitzung. Das ist `CLAUDE.md` zusammen mit jeder Datei, die sie importiert. Jeder Universal-Subagent und jeder Workflow-Agent lädt sie erneut. Eine solche Datei wächst gern, bis der größte Teil von ihr Aufgaben betrifft, die nicht die gerade anstehende sind.

Eine Wissensbasis hält sie klein. Sie hat zwei Teile:
- einen **Kern**, den jede Aufgabe braucht;
- **Themendateien**, die eine Aufgabe nur liest, wenn sie sie braucht.

Der Kern enthält eine **Karte**, die für jede Themendatei die Aufgaben nennt, die sie lesen müssen.

Die Methode dahinter, die Messungen und was sie kosten, stehen in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.de.md#optimierung-der-wissensbasis).

## Inhalt

- [Der Aufbau](#der-aufbau)
- [Warum der Kern klein bleiben soll](#warum-der-kern-klein-bleiben-soll)
- [Erste Schritte](#erste-schritte)
- [Die Skills](#die-skills)
  - [forge-kb-init: einrichten](#forge-kb-init-einrichten)
  - [forge-kb-check: ist sie in Form?](#forge-kb-check-ist-sie-in-form)
  - [forge-kb-learn: weiterwachsen lassen](#forge-kb-learn-weiterwachsen-lassen)
  - [forge-kb-optimize: aufteilen, wo es sich lohnt, aufräumen](#forge-kb-optimize-aufteilen-wo-es-sich-lohnt-aufräumen)
- [Belege für Regeln](#belege-für-regeln)
- [Die zwei Einstellungen der Richtlinie](#die-zwei-einstellungen-der-richtlinie)
- [Die Seite im Panel](#die-seite-im-panel)
- [Sicherheit](#sicherheit)
- [Voraussetzungen](#voraussetzungen)
- [Kosten und Daten](#kosten-und-daten)
- [Was noch fehlt](#was-noch-fehlt)

## Der Aufbau

```text
CLAUDE.md          imports AGENTS.md, nothing else
AGENTS.md          the core, loaded into every session:
                     what the project is; the map of topic files and their triggers;
                     "Always", one-line rules every task keeps; the rules for keeping
                     the knowledge base and for learning; the way of working; what
                     will not be built; a minimal project map
AI/
  README.md        the policy: what is worth writing down, where it goes, the form
                   of an entry, the learning mode and the size limits
  <topic>.md       one topic a file, read when a task matches its trigger
  .kb/             the tools' working folder: backups, reports, state, the learning log
```

- **Der Kern ist `AGENTS.md`**, und `CLAUDE.md` importiert sie nur, weil auch andere Coding-Tools `AGENTS.md` lesen.
- **Die Karte macht es wirksam.** Jede Zeile nennt eine Themendatei und die Aufgaben, die sie zuerst lesen müssen, zum Beispiel „den Zahlungsablauf oder eine Rückerstattung anfassen“. Nenne die Aufgaben und das Thema, nicht nur die Dateien: in unseren Tests löste ein Auslöser, der nur Dateien nannte, bei einer Aufgabe, die von seinem Thema handelte, nicht aus.
- **„Always“** enthält einige einzeilige Regeln, die jede Aufgabe einhalten muss, jede mit einem Verweis auf die Datei mit den Einzelheiten. Eine Regel, deren Bruch teuer ist und die mehrere Themen betrifft, gehört hierher. Eine solche Zeile wirkte auch dann, wenn die Themendatei nicht geöffnet wurde.
- **Teile sie.** Committe `CLAUDE.md`, `AGENTS.md` und `AI/`, damit alle, die am Projekt arbeiten, dieselben Anweisungen bekommen. Nur `AI/.kb/` bleibt außerhalb der Versionskontrolle. Das richtet Init ein, sofern du nichts anderes verlangst.

## Warum der Kern klein bleiben soll

- **Jede Zeile des Kerns wird immer wieder bezahlt.**
  - Wenn eine Sitzung oder ein Agent startet oder der Prompt-Cache abgelaufen ist, wird der Kern in den Cache geschrieben. Claude Code nutzt die Cache-Lebensdauer von einer Stunde, und das Schreiben kostet das Doppelte des Eingabepreises.
  - Bei jeder anderen Anfrage wird der Kern zu einem kleinen Bruchteil des Eingabepreises aus dem Cache gelesen.
- **Der Gewinn ist am größten, wo viele Kontexte kalt starten:** Subagenten, Workflow-Agenten, Headless-Läufe, ein abgelaufener Cache. In einer langen Unterhaltung wird der Kern aus dem Cache gelesen, was günstig ist, daher ist die Ersparnis dort klein. Jede Sitzung gewinnt aber Platz in ihrem Kontext.
- **Auch das Lesen von Themendateien kostet.** Eine Themendatei, die eine Aufgabe liest, bleibt in ihrem Kontext, und das Lesen kann zusätzliche Runden brauchen. Eine Aufteilung lohnt sich nur bei präzisen Auslösern. Liest jede Aufgabe jede Themendatei, wird nichts gespart.
- **Keine Versprechen.**
  - Wir versprechen keine besseren Antworten.
  - Bei einem Abonnement können wir nicht sagen, wie viel langsamer die Nutzungslimits sinken.

## Erste Schritte

1. **Installiere den Mod** (siehe die [README](README.de.md#installation)). Die Skills kommen mit.
2. **Öffne die Seite.** Öffne im Ordner des Projekts das Panel und drücke `t` (die Optimierungsseite). Solange die Wissensbasis nicht eingerichtet ist, sagt ihre Zeile `nicht eingerichtet · ← hier beginnen ▸`. Drücke sie.
   - Oder tippe `/forge-agent-tree:forge-kb-init`: Claude Code listet die Skills unter dem Namen des Plugins auf.
3. **Folge dem Block `Erste Schritte`.** Er nummeriert die Schritte und markiert den, der dran ist: der Schritt pulsiert, und ein Hinweis daneben sagt es (`← hier beginnen`). Prüfen, Lernen und Optimieren öffnen sich, sobald Init den Rahmen geschrieben hat: einen Kern mit einer Richtlinie. Ein Kern ohne die Lernregel zählt auch; die Seite sagt dann, dass Claude nur auf Anfrage lernt.
4. **Drücke `► Init`.**
   - Es verschafft sich einen Überblick über das Projekt und stellt in einer Nachricht einige Fragen. Jede Frage lässt sich überspringen, und „die Standardwerte“ ist auch eine Antwort.
   - Dann schlägt es die Dateien vor: ihren Baum, Zweck und Auslöser jeder Datei und einen Entwurf des Kerns. Noch schreibt es nichts.
5. **Genehmige es.** Lies den Vorschlag, dann drücke `► schreiben` (es pulsiert, `← wenn Claude vorgeschlagen hat`) oder führe den Skill erneut mit `write` aus.
   - `► schreiben` erscheint, sobald die Runde von Init endet, auch nach seinen Fragen: die Seite kann Fragen nicht von einem Vorschlag unterscheiden. Drücke es, sobald Claude die Dateien vorgeschlagen hat.
   - Hat ein `write` nichts geschrieben, kommt `► schreiben` einmal zurück, falls Claude stattdessen vorgeschlagen hat. Ein zweites `write`, das nichts schreibt, heißt, dass es nichts zu schreiben gab, und es kommt nicht zurück.
   - Warum ein zweiter Druck: die Berechtigungen eines Skills gelten nur für die Runde, in der er gestartet wurde.
   - Ein einfaches „Ja“ funktioniert auch, aber dann fragt Claude Code vor jedem Schreiben um Erlaubnis.
6. **Von da an** zeigt sich die ganze Seite:
   - `► schnell` pulsiert, mit `← als Nächstes: ein erstes Urteil`, bis zur ersten Prüfung. Sie prüft die Wissensbasis und fällt ein Urteil;
   - das Lernen hält sie aktuell (siehe [unten](#forge-kb-learn-weiterwachsen-lassen)).

## Die Skills

Jeder Skill läuft als gewöhnliche Runde deiner Sitzung, auf ihrem Modell, als hättest du ihn getippt. Die Schaltflächen des Panels tippen ihn für dich. Solange Claude beschäftigt ist, reiht Claude Code den Lauf ein, bis die Runde endet.

### forge-kb-init: einrichten

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Was eine Wissensbasis hinzufügt, ist keine Zusammenfassung des Codes: der Code beschreibt sich selbst, und eine Kopie driftet von ihm weg. Init schreibt drei Dinge:
1. **Der Rahmen:**
   - der Kern mit seiner Karte, den Regeln zu seiner Pflege und der Regel zum Lernen;
   - eine `CLAUDE.md`, die nur den Kern importiert;
   - die Richtlinie;
   - Themendateien für die Bereiche des Projekts.
2. **Was nur Menschen wissen:** wofür das Projekt da ist, die Entscheidungen und warum, und was man nicht tun soll. Es kommt aus deinen Antworten, nie aus Raten.
3. **Eine minimale Projektkarte:** nur, was sich langsam herausfinden lässt. Das heißt, wie man das Projekt baut, testet und ausführt, seine Einstiegspunkte und eine kurze Tabelle der obersten Ordner.

**Die Schritte:**
1. **Ein Überblick.** Es liest, was Claude Code lädt, die Themendateien, die Richtlinie, die Anweisungsdateien anderer Tools, die Manifeste, CI, die Dokumente und Ordner sowie Größe und Alter des Verlaufs.
2. **Ein Interview**, jede Frage überspringbar:
   - wofür das Projekt da ist und für wen;
   - die Sprache, in der es mit dir spricht (standardmäßig die, in der du schreibst), und die Sprache der Wissensbasis (standardmäßig Englisch);
   - die bisherigen Entscheidungen, was nicht getan werden darf und was nicht gebaut wird;
   - die Arbeitsweise;
   - Konventionen, die der Code nicht zeigt;
   - ob die Wissensbasis aus der Versionskontrolle herausbleiben soll (standardmäßig nein);
   - der Lernmodus (standardmäßig schreibt es selbst).
3. **Ein Vorschlag** und ein Halt, bis du ihn genehmigst.
4. **Das Schreiben**: erst eine Sicherung, dann die Dateien, dann die Wache (siehe [Sicherheit](#sicherheit)).

**Bei einem Projekt, das schon Anweisungen hat:**
- **Es überschreibt nie.** Was es hinzufügt, kommt neben den bestehenden Text, und die Wache prüft, dass jede Zeile, die da war, noch da ist. Eine Zeile darf auch in eine andere Datei gewandert sein.
- **Eine `CLAUDE.md` mit Inhalt** hat ihren Text wortwörtlich in `AGENTS.md` verschoben bekommen und wird zum Import.
- **Eine vorhandene `AGENTS.md` oder Richtlinie bleibt.** Nur die Teile des Rahmens, die ihnen fehlen, werden vorgeschlagen, in ihrer eigenen Sprechweise.
- **Anweisungsdateien anderer Tools** (Copilot, Cursor, Gemini) werden gelesen: ihre Projektregeln werden für den Kern vorgeschlagen, mit Quellenangabe. Keine davon wird gelöscht.
- **Es teilt nicht auf und räumt nicht auf.** Es empfiehlt die Prüfung, die sagt, ob eines von beiden nötig ist.

**In einer anderen Sprache** wird jede Datei in dieser Sprache geschrieben, mit einer Ausnahme: die Zeile mit den Größenlimits der Richtlinie bleibt auf Englisch, weil die Tools sie lesen.

### forge-kb-check: ist sie in Form?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Er prüft den Kern und die Themendateien und fällt ein Urteil.

**Was er prüft:**
- **Von einem Skript gezählt,** exakt und kostenlos:
  - die Größen, gegen die Größenlimits des Projekts;
  - Wiederholungen, wortwörtlich;
  - tote Verweise auf Dateien und Pfade, die nicht existieren, und auf einen Abschnitt allein über seinen Titel (`siehe "Töne"`), wenn dieser Abschnitt in einer anderen Datei steht, wie eine Aufteilung sie hinterlässt;
  - ob `AI/.kb/` von der Versionskontrolle ignoriert wird;
  - was sich geändert hat, seit die Wissensbasis erfasst wurde, etwa ein neuer Abschnitt am Ende des Kerns.
- **Vom Modell beurteilt:**
  - Wiederholungen in anderen Worten;
  - veralteter Text;
  - Widersprüche;
  - welche Teile des Kerns nur zu einem Thema gehören: der Anteil des Kerns, der sich aufteilen ließe.
- **Mit `thorough`** prüft er zusätzlich bis zu 10 Aussagen gegen den Code.

**Er liest nur.** Er schreibt seinen Bericht und sonst nichts, unter `AI/.kb/`: `check-<time>.md` mit einer `.json` daneben und `check-latest.json` für das Panel.

**Die Urteile:**

| Urteil | Wann | Was zu tun ist |
|---|---|---|
| ▲ **Aufteilen** | Der Kern liegt über seinem Größenlimit, und die Hälfte oder mehr ließe sich aufteilen. Dieses Urteil geht den anderen vor. | Führe [den Optimierer](#forge-kb-optimize-aufteilen-wo-es-sich-lohnt-aufräumen) aus: er schätzt zuerst die Bilanz und verschiebt den Text wortwörtlich nur dort, wo es sich lohnt. |
| ▲ **Weiter aufteilen** | Dasselbe, wo es schon Themendateien gibt. | Dasselbe. |
| ✓ **So lassen** | Der Kern liegt innerhalb seines Größenlimits, mit höchstens 5 Funden zu Wiederholungen oder veraltetem Text und ohne Fehler. | Nichts. Der Bericht listet die Funde auf, falls du sie beheben willst. |
| ✓ **So lassen, über dem Limit** | Dasselbe, aber der Kern liegt über seinem Limit. | Erhöhe das Größenlimit des Kerns auf den Wert, den der Bericht vorschlägt: die Größe des Kerns plus ein Zehntel, aufgerundet auf 5 KB. Nutze die Zeile `Größenlimit des Kerns` der Seite oder bearbeite die Zeile der Richtlinie. |
| ▲ **Von Hand aufräumen** | Mehr als 5 Funde oder ein Fehler, aber insgesamt höchstens 10. | Behebe die aufgelisteten Funde (jeder kommt mit `file:line`) oder bitte Claude, sie zu beheben. |
| ▲ **Aufräumen** | Insgesamt mehr als 10. | Führe den Optimierer mit `tidy` aus: er schlägt für jeden Fund eine Änderung vor und wendet die an, die du behältst. |

- **Ein Fehler zählt unabhängig von der Größe:** ein toter Verweis, ein Widerspruch oder eine Aussage, der der Code widerspricht.
- **Die letzten vier Urteile gelten,** wenn der Kern innerhalb seines Größenlimits liegt oder darüber mit weniger als der Hälfte, die sich aufteilen ließe.
- **Die Schwellen** (5, 10 und eine Hälfte) sind Erfahrungswerte. Sie wurden an einer Handvoll Projekte festgelegt und gelten für jedes Projekt gleich.

**Was er aus dem Urteil herauslässt** (neu in 0.2.1):
- **Überschriften und die Kopfzeile einer aufgeteilten Datei** zählen nicht als Wiederholungen: eine Aufteilung lässt die Überschrift eines verschobenen Abschnitts bewusst an ihrer alten Stelle.
- **Ein bewusst behaltener Fund:** ein Fund, den das Aufräumen des Optimierers mit seinem Grund so belassen hat, wie er ist, wird in `AI/.kb/kept.json` festgehalten. Der Bericht führt ihn unter „Kept on purpose“ auf, und das Urteil lässt ihn heraus, bis sich sein Text ändert. So kommt das Urteil nach einem Aufräumen zur Ruhe.
- **Ein Verweis über die alte Stelle eines verschobenen Abschnitts** führt durch den an seiner Stelle gelassenen Zeiger weiterhin dorthin. Der Bericht führt ihn für das Aufräumen auf, das ihn auf die neue Datei richten kann.
- **Themendateien über ihrem Größenlimit** werden mit dem Schritt aufgeführt, der sie aufteilt (`plan` des Optimierers). Eine Datei, die ein Plan ganz gelassen hat, wird getrennt aufgeführt, mit ihrem Grund.

**Die geschätzte Ersparnis.** Der Bericht schätzt auch, was eine Aufteilung gespart hätte. Er spielt die aufgezeichnete interaktive Arbeit des Projekts aus den lokalen Transcripts von Claude Code nach, als wäre der aufteilbare Teil des Kerns schon in Themendateien gewesen.
- Es ist eine Projektion, keine Messung, und das Urteil hängt nicht von ihr ab.
- Ein Projekt ohne Verlauf bekommt den Gewinn je Ereignis (eine gecachte Anfrage, ein Kaltstart, ein neuer Agent) und einen Beispieltag, als solche gekennzeichnet.

**Lesezugriffe auf Themendateien.** Wo es Themendateien gibt, zählt der Bericht aus denselben lokalen Transcripts auch, wie viele der neuesten interaktiven Sitzungen (bis zu 30) jede Themendatei lasen. Eine Datei, die in mindestens der Hälfte gelesen wurde, sobald es 10 Sitzungen gibt, wird genannt: sie gehört womöglich in den Kern. Das ist eine Messung, sie wird nur aufgelistet, und das Urteil hängt nicht von ihr ab. Gezählt werden nur die Lesezugriffe des Hauptthreads, nicht die eines Subagenten.

**Zwei Arten zu zählen:**
- **`script`** (der Standard): Node zählt. Es ist exakt und braucht weniger Tokens.
- **`model`**: das Modell zählt selbst, ganz ohne Node. Es kostet mehr Tokens und ist weniger exakt.
- Fehlt Node, sagt der Skill es und bietet den Modellmodus an. Er schaltet nie von selbst um.

### forge-kb-learn: weiterwachsen lassen

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**Die Messlatte.** Ein Eintrag kommt nur hinein, wenn eine künftige Sitzung ihn nicht in fünf Minuten aus dem Code herausfinden könnte und er dieser Sitzung Stunden sparen würde. Beispiele sind eine Messung, eine Wand, gegen die man lief, eine verworfene Alternative (und warum) oder eine Falle. „Nichts Behaltenswertes“ ist eine gültige und häufige Antwort.

**Gelernt wird auf zwei Wegen:**
1. **Am Ende einer Aufgabe, nach der Lernregel des Kerns,** die Init schreibt. Claude fragt sich, ob die Aufgabe etwas gelehrt hat, das die Messlatte erreicht. Wenn ja, schreibt Claude es dorthin, wo es hingehört, mit seinem Beleg, protokolliert es und beendet seine Antwort mit einer Zeile, die sagt, was es geschrieben hat. Im Modus „schlägt erst vor“ listet es stattdessen die Kandidaten auf. Erreicht nichts die Messlatte, sagt es nichts. Das braucht keinen eigenen Lauf.
2. **Der Skill, für eine bewusste Ernte:**
   - dieser Sitzung seit ihrer letzten Ernte, bis zur letzten Komprimierung (was danach kam, ist noch in Claudes Kontext);
   - oder einer vergangenen Sitzung des Projekts (`session <id>`).

**Wie der Skill arbeitet:**
- **Er liest eine Zusammenfassung des Transcripts der Sitzung:** die Worte beider Seiten, eine Zeile je Tool-Aufruf, die ersten Zeilen eines Fehlers und die Antworten der Subagenten. Das Denken und die Tool-Ergebnisse lässt er weg. Eine lange Sitzung wird in Teilen gelesen.
- **Er korrigiert, bevor er hinzufügt.** Was die Arbeit als falsch oder veraltet erwiesen hat, kommt zuerst, jede Korrektur als eigener Eintrag.
- **Er leitet jeden Kandidaten weiter:**
  - in den Kern, nur für das, was jede Aufgabe prägt;
  - in eine Themendatei, dorthin, wo der Leser sein wird, wenn er es braucht;
  - in einen Code-Kommentar;
  - in das persönliche Gedächtnis des Assistenten, für die Art, wie jemand gern arbeitet. Diese listet er nur auf, er schreibt sie nicht;
  - oder nirgendwohin.

**Die zwei Modi,** in der Richtlinie festgelegt:
- **Schreibt selbst** (der Standard): er schreibt die Einträge und protokolliert jeden in `AI/.kb/learn-log.md`, den neuesten zuerst. Eine Korrektur behält den alten Text im Log.
- **Schlägt erst vor:** er listet die Kandidaten nummeriert mit ihren Belegen auf und hält an. `► schreiben` oder der Skill mit `write 1 3` schreibt die, die du behältst.
- **`propose`** listet immer erst auf, egal in welchem Modus.

**Er beobachtet, was er geschrieben hat** (neu in 0.2.0):
- **Ein Detektor für eine Regel zu einem Befehl oder zur Umgebung** (ein fehlendes Programm, eine Form oder ein Flag, das ein Befehl braucht, ein Pfad, eine Version), nie für eine Entwurfsentscheidung. Siehe [Belege für Regeln](#belege-für-regeln).
- **Er fügt nie wieder hinzu, was du entfernt hast.** Wenn ein Eintrag, von dem das Log sagt, er sei hinzugefügt worden, aus der Wissensbasis verschwunden ist und der Optimierer ihn weder verschoben noch umgeschrieben hat, nimmt das Lernen an, dass du ihn entfernt hast, und fügt ihn nicht erneut hinzu.

**Was er nie tut:**
- **Er entfernt oder kehrt nie die Entscheidung eines Menschen um,** etwa eine Regel, die du gesetzt hast, oder ein „Won't do“. Stattdessen listet er die Entscheidung für dich auf.
- **Er committet nie.**

### forge-kb-optimize: aufteilen, wo es sich lohnt, aufräumen

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Er tut zwei Dinge und schreibt erst, nachdem du genehmigt hast:
1. **Aufteilen:** er verschiebt, was nur manche Aufgaben brauchen, wortwörtlich aus dem Kern in Themendateien, wo die Bilanz sich lohnt. Er teilt auch die Themendateien auf, die über ihrem Größenlimit liegen.
2. **Aufräumen:** er behebt, was die Prüfung fand (Wiederholungen, veralteter Text, tote Verweise) oder geht auf Wunsch jede Zeile durch.

**Warum er zuerst schätzt.** Text aus dem Kern zu verschieben spart seine Tokens bei jeder Anfrage einer Sitzung, die ihn nicht liest. Eine Sitzung, die ihn liest, zahlt die Tokens der Datei zurück, und jedes Lesen braucht zusätzliche Runden, von denen jede den ganzen Kontext neu liest. In unseren Tests sparte eine Aufteilung bei einem Projekt 20% und kostete bei einem anderen 15% mehr: dort verließ wenig den Kern, und die meisten Aufgaben lasen die neuen Dateien einzeln zurück. Deshalb schätzt der Optimierer die Bilanz, bevor er etwas vorschlägt, und schlägt nichts vor, wenn es sich nicht lohnt.

**`plan`** (der Standard) liest nur:
1. **Eine Stichprobe der eigenen Aufgaben des Projekts:** die neuesten 30 Anfragen aus den lokalen Transcripts von Claude Code für das Projekt (die erste echte Anfrage einer Sitzung und jede nach `/clear` oder einer langen Pause). Bei weniger als 10 schreibt das Modell selbst 15 typische Aufgaben, und der Bericht sagt es.
2. **Der Durchgang des Modells:** ein Ziel für jeden Block des Kerns (bleibt, eine neue Themendatei, eine bestehende), Name und Auslöser jeder neuen Datei und für jede Aufgabe der Stichprobe die Dateien, die sie lesen würde. Eine Aufgabe, deren Text nicht sagt, worum es geht (eine Freigabe, ein „weiter“), wird als unklar markiert und ausgelassen.
3. **Die Regeln, von einem Skript:**
   - eine Datei, die die Hälfte der Aufgaben oder mehr lesen würde, bleibt im Kern;
   - zwei Dateien, die von mindestens 70% der Aufgaben, die eine von beiden lesen, zusammen gelesen werden, wobei eine unter 3 KB liegt, werden zu einer;
   - eine Datei unter 2 KB geht in die Datei ein, mit der sie am häufigsten gelesen wird, oder bleibt im Kern;
   - die Zeile jeder neuen Datei in der Karte wird mitgezählt: sie wird in jede Sitzung geladen.
4. **Die Bilanz:** für jede neue Datei ihre Tokens bei jeder Anfrage einer Sitzung, die sie nicht liest, gegen 4 zusätzliche Runden des Sitzungskontexts, wo sie gelesen wird. Länge und Kontext der Sitzung sind die Mediane des Projekts aus seinen Transcripts; bei weniger als 3 aufgezeichneten Sitzungen Standardwerte (40 Anfragen, ein Kontext von 80k Tokens), und der Bericht sagt es. 4 Runden je Lesen wurden an gemessenen Läufen zweier Projekte kalibriert. Wo Themendateien schon existieren und genug Sitzungen aufgezeichnet sind, werden deren gemessene Leseanteile genutzt.
5. **Das Urteil:** „aufteilen“, wenn die Nettoersparnis 10% dessen erreicht, was der Kern eine Sitzung kostet; sonst „so lassen, wie es ist“ und, wo der Kern über seinem Größenlimit liegt, der Rat, das Limit zu erhöhen.

Der Bericht (`AI/.kb/optimize-<time>.md`) nennt den Kern vorher und nachher, die neuen Dateien mit ihren Auslösern und Anteilen, was im Kern bleibt und warum, und die Bilanz. Er zeigt keinen Aufgabentext, nur Zahlen und Anteile.

**Themendateien über ihrem Größenlimit** (neu in 0.2.1). `plan` nimmt auch jede Themendatei, die über ihrem Größenlimit liegt, es sei denn, ein Plan hat sie ganz gelassen:
- **Das Modell arbeitet mit der Gliederung der Datei:** ihren Abschnitten, und einen Abschnitt über dem Limit sieht es als seinen einleitenden Teil und seine Unterabschnitte. Es liest einen Teil nur, wo eine Überschrift nicht genug sagt, nie die ganze Datei.
- **Eine Ebene, kein Baum.** Eine neue Datei steht neben ihrer Elterndatei, und die Karte des Kerns nennt sie in der Zeile der Elterndatei, mit dem, wann sie zu lesen ist: „Vor einem Dialog lies auch `AI/FRONTEND_DIALOGS.md`.“ Die Überschrift eines verschobenen Abschnitts bleibt an ihrer alten Stelle, darunter „Moved word for word to `FRONTEND_DIALOGS.md` on …“, sodass alte Verweise weiterhin dorthin führen.
- **Das Größenlimit entscheidet, was vorgeschlagen wird; die Schätzung informiert nur.** Jeder Punkt sagt, was die Aufteilung je Sitzung an Tokens sparen oder kosten würde, zum Preis eines Cache-Lesens. Eine Themendatei wird nur bezahlt, wenn eine Aufgabe sie liest, daher spart eine Aufteilung bei einer großen Wissensbasis oft wenig, und der Bericht sagt das: „proposed for the size limit“.
- **Der Platz im Kern.** Jede neue Datei fügt der Karte des Kerns einen Satz hinzu, bei jeder Anfrage. Das Modell erfährt, wie viel Platz der Kern noch hat, und zieht wenige breite Dateien vielen schmalen vor. Der Bericht nennt bei jedem Punkt die Größe des Kerns: „The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB“.
- **Ganz gelassen:** eine Datei, die sich nicht teilen lässt (ein Abschnitt ohne Unterabschnitt oder ein Archiv, das keine Aufgabe liest), bleibt ganz, mit ihrem Grund. Eine Aufteilung, die eine Datei über dem Limit ließe, teilt entweder weiter oder sagt, warum diese Datei ganz bleibt. Eine Aufteilung, die du bei den Nummern auslässt, bleibt ebenfalls ganz, auf dein Wort. Jede wird in `AI/.kb/kept.json` festgehalten und nicht erneut vorgeschlagen, bis sie um ein Zehntel wächst. Um eine erneut zu planen, nenne sie: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Die Berichte drucken diesen Befehl neben jede ganz gelassene Datei.

**`write`** ist die Genehmigung: führe den Skill erneut mit `write` aus oder drücke `► schreiben`. Um nur einige Punkte zu behalten, gib ihre Nummern an: `write 2,4` oder `write 1-5`. Alles, was keine Zahl und kein Bereich ist, wird abgelehnt, und nichts wird geschrieben. Ein Skript erledigt die Arbeit, ohne Modell:
- erst eine Sicherung;
- die Blöcke wandern wortwörtlich, unter den Überschriften, unter denen sie standen; jede neue Datei beginnt mit ihrem Titel und einer Zeile, die sagt, wann sie zu lesen ist; die Karte bekommt eine Zeile je Datei, nur mit der Datei und ihrem Auslöser;
- jede Datei behält ihre Zeilenenden;
- **die Zeilenprüfung:** jede Zeile des alten Kerns muss wortwörtlich in den neuen Dateien stehen. Bei einem Fehlen oder einem Fehler der Wache wird das Schreiben rückgängig gemacht und die Sicherung wiederhergestellt;
- es schreibt nichts, wenn sich die Wissensbasis seit dem Plan geändert hat;
- nach der Aufteilung einer Themendatei listet es die Verweise auf, die einen verschobenen Abschnitt über seine alte Stelle erreichen (das nächste Aufräumen bietet an, sie auf die neue Datei zu richten), und die Dateien außerhalb der Wissensbasis, die eine aufgeteilte Datei nennen, etwa ein Befehl oder ein Agent, zum Prüfen von Hand.

**`tidy`** arbeitet mit den Funden der letzten Prüfung. Ist die Prüfung älter als die letzte Änderung der Wissensbasis, verlangt er zuerst eine Prüfung.
- Das Modell schlägt für jeden Fund eine Änderung vor: der genaue alte Text, der neue Text, die Art und warum.
- **Er erfindet nie** eine Regel, schwächt kein Muss ab und entfernt nie die Entscheidung eines Menschen oder eine „Won't do“-Zeile. Eine Entwurfsentscheidung bleibt auch dort, wo der Code sie umsetzt. Ein Widerspruch wird für dich aufgelistet, nie entschieden. Wo eine seiner Seiten die Lernzeile der Richtlinie ist, klärt ihn die Zeile `Lernen` der Seite per Knopfdruck.
- **Er darf einen Fund so lassen, wie er ist,** mit seinem Grund: etwa zwei Einträge derselben Form, die Verschiedenes festhalten. `tidy write` hält ihn fest, und die Prüfung lässt ihn heraus, bis sich sein Text ändert.
- Du bekommst eine nummerierte Liste. `tidy write`, mit den Nummern, die du behalten willst (keine: alle), oder `► schreiben` wendet sie an: eine Sicherung, jede Änderung nur dort, wo ihr alter Text genau einmal steht, die Wiedergabe des Logs (die auf den alten Text angewandten Änderungen müssen genau den neuen Text ergeben), die Wache und ein Änderungsprotokoll (`AI/.kb/changes-<time>.md`).

**`tidy full`** ist der sorgfältige Durchgang über jede Zeile jeder Datei, nur auf Wunsch: ein Subagent je Datei, mit denselben Regeln und einer weiteren Prüfung, dass jede alte Zeile entweder behalten oder durch eine Änderung erklärt ist.
- **Wann es sich lohnt:** nur nach einem großen Umbau, etwa vielen zusammengeführten Dokumenten, dem ersten Aufräumen eines alten Projekts oder einer großen Aufteilung. Bei einer von Hand gepflegten Wissensbasis bringt er wenig: in unserer Messung machte er eine um 0.6% kleiner, und sein Wert waren einige Korrekturen, eine davon ein echter Fehler, den die Prüfung nicht gesehen hatte.
- **Was es kostet:** etwa $3–6 für eine Wissensbasis von 115 KB, mehr für eine größere. Über 200 KB hält er zuerst mit seiner Schätzung an, und `tidy full go` (oder `► los` auf der Seite) führt ihn aus.
- **Worauf zu achten ist:** lies die nummerierte Liste, bevor du sie genehmigst. Er schreibt Text um, und über die Widersprüche entscheidest du.

**Was er nicht tut:** er baut keinen Baum (jede Themendatei bleibt eine Ebene unter der Karte des Kerns), committet nicht und läuft nicht von selbst: keine Option startet ihn. Der volle Durchgang formuliert nur um: er teilt nichts auf.

## Belege für Regeln

Eine Regel zu einem Befehl oder zur Umgebung lässt sich daran messen, was deine Sitzungen tun. Das Lernen gibt einer solchen Regel einen **Detektor**, und die Prüfung zählt in deinen Sitzungen, wie oft die Regel vorkam, galt oder widerlegt wurde.

- **Ein Detektor** nennt seine Regel (die Datei und die ersten Worte der Regel, wie sie dort stehen) und drei Muster:
  - `scope`, auf die Befehle: wann die Regel zählt (`pytest`);
  - `confirm`, auf einen solchen Befehl und seine Ausgabe: die Regel galt (`python -m pytest` und seine Tests bestanden);
  - `contradict`, optional: die Regel galt nicht, zum Beispiel funktionierte der Weg, vor dem sie warnt. Der Fehler, der die Regel lehrte, bestätigt sie, ist also nie das contradict.
- **Er wird nur bei Belegen übernommen.** Das Skript des Lernens behält einen Detektor nur, wo sein `confirm` in mindestens zwei der neuesten Sitzungen des Projekts galt, und nennt diese Sitzungen selbst. Ein Muster muss kompilieren, unter 200 Zeichen bleiben und keine wiederholte Gruppe mit einer Wiederholung darin enthalten (die ewig laufen könnte). Ein Detektor, der das nicht erfüllt, wird ausgelassen, und die Regel bleibt, wie geschrieben.
- **Einmal übernommen, ist er fest.** Später darf sich nur sein `contradict` ändern: eine Korrektur kann eine Regel nur aus den Belegen nehmen, sie nie erfinden. Ein neuer Detektor braucht eine neue ID.
- **Die Prüfung zählt ihn,** mit dem Skript, über die neuesten 30 interaktiven Sitzungen: ein Abschnitt **Rule evidence** in ihrem Bericht, eine Tabelle der Regeln mit der Zahl der Sitzungen, in denen jede vorkam, galt und widerlegt wurde, und die Regeln, die nie vorkamen. Eine Regel, die zuletzt später widerlegt wurde, als sie zuletzt galt, ist ein Fund, ab 10 Sitzungen: sie ist womöglich veraltet. Das Urteil hängt nicht davon ab.
- **Das Panel** zeigt es unter `Letzte Prüfung`: `Regeln  12 überwacht · ▲ 1 strittig`.
- **Die Detektoren sind lokal,** in `AI/.kb/detectors.json`, neben dem Zustand der anderen Tools. Der Modellmodus der Prüfung (ohne Node) zählt keine.

## Die zwei Einstellungen der Richtlinie

Die Richtlinie (`AI/README.md`) gehört dem Projekt. Sie sagt:
- was aufschreibenswert ist und wohin es gehört;
- welche Form ein Eintrag hat: die Regel oder die Tatsache, warum, und woher wir es wissen (gemessen, gelesen oder geschlossen);
- erst korrigieren, dann hinzufügen;
- wie man schreibt.

Zwei ihrer Zeilen sind Einstellungen, die die Tools lesen:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **Der Lernmodus** ist `writes on its own` oder `proposes first`.
- **Die Größenlimits:**
  - **Die Standardwerte sind 15 KB für den Kern und 25 KB für eine Themendatei.** Es sind Erfahrungswerte, keine Messungen.
  - **Ein gut organisiertes großes Projekt braucht womöglich dauerhaft einen größeren Kern.** Die Prüfung sagt dann „so lassen, über dem Limit“ und schlägt einen neuen Wert vor.
  - **Ohne die Zeile gelten die Standardwerte.** `► Init` fügt die Zeile neben dem bestehenden Text hinzu.
- **Sie ändern:**
  - Die Seite ändert jede der beiden Einstellungen mit einem Druck und sichert vorher die Richtlinie.
  - Die Größenlimits ändern sich in Schritten von 5 KB, innerhalb von 5–100 KB für den Kern und 10–100 KB für eine Themendatei.
  - Oder bearbeite die Zeile von Hand.
- **Beide Zeilen werden nur auf Englisch erkannt, wie oben geschrieben.** In einer Wissensbasis in einer anderen Sprache bleiben diese beiden Zeilen englisch.

## Die Seite im Panel

`t` öffnet die Optimierungsseite, eine Zeile für jeden Weg, weniger Tokens zu verbrauchen. Ihre Zeile `Wissensbasis` öffnet diese Seite. `h` zeigt die Hilfe der Seite.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="Die Seite der Wissensbasis im Forge HUD: eine schnelle Prüfung wartet auf die Runde, läuft und ändert das Urteil von von Hand aufräumen zu so lassen"></p>

| Zeile | Was sie zeigt |
|---|---|
| `Immer geladen` | Die Dateien des Kerns, ihre Größe und eine Schätzung ihrer Tokens. Darunter `▲ über dem Größenlimit von 15 KB`, wenn der Kern über seinem Limit liegt. |
| `Themendateien` | Wie viele es gibt, wo, und ihre Größe. `▲ 1 über 25 KB`, wenn eine Datei über ihrem Limit liegt; eine Datei, die ein Plan ganz gelassen hat, zählt nicht, bis sie um ein Zehntel wächst. |
| `Letzte Prüfung` | Das Urteil mit seinem Zeichen und wann sie lief. Darunter die geschätzte Ersparnis, `von selbst · ≈$0.31`, wenn der Mod die Prüfung selbst gestartet hat, und die [Belege für Regeln](#belege-für-regeln) (`Regeln  12 überwacht · ▲ 1 strittig`), wo das Lernen Detektoren geschrieben hat. Ein Widerspruch steht darunter als `▲ 1 Widerspruch · du entscheidest`; wo eine Seite die Lernzeile der Richtlinie ist, sagt eine Zeile, dass die Zeile `Lernen` ihn per Knopfdruck klärt. Solange ein Widerspruch steht, wird das Urteil nie als erledigt markiert. |
| `Seitdem geändert` | Die Dateien, die bearbeitet wurden, seit die Wissensbasis erfasst wurde, und die neuen (`+AI/x.md`). `▲ neuer Abschnitt am Ende: …`, wenn der Kern an seinem Ende gewachsen ist, was nicht dort ist, wo neues Wissen hingehört. |
| `Prüfen  ► schnell  ► gründlich` | Führt die Prüfung aus. |
| `Lernen  ► jetzt  ► vorschlagen` | Führt das Lernen aus. `► jetzt` schreibt oder listet, wie es der Modus des Projekts sagt. Darunter der letzte Eintrag des Lern-Logs (`zuletzt: ✓ 3 Einträge` oder `zuletzt: nichts behalten`). |
| `► Init` | Führt Init aus. Daneben `✓ der Rahmen ist vollständig` oder was dem Rahmen fehlt (`fehlt: die Richtlinie, …`). Ein Kern ohne die Lernregel sagt es in Blau darunter: Claude lernt dann nur auf Anfrage, und `► Init` fügt die Regel hinzu. |
| `► schreiben` | Erscheint, sobald `► Init` oder `► vorschlagen` in dieser Sitzung fertig ist, und genehmigt, was es vorgeschlagen hat. |
| `Optimieren  ► planen  ► ordnen  ► voll` | Führt den Optimierer aus: einen Plan, der den Kern und die Themendateien über ihrem Limit aufteilt, ein Aufräumen nach der letzten Prüfung oder den vollen Durchgang, der nur umformuliert. Darunter die Schätzung des vollen Durchgangs nach der Größe der Wissensbasis und der letzte Schritt (`zuletzt: ▲ Plan: aufteilen · 89.5 KB → 10.3 KB · ≈ +50%`, `zuletzt: ▲ Plan: 5 Themendateien teilen · 7 neue`, `zuletzt: ✓ Änderungen geschrieben: 2`, `zuletzt: ▲ 31 so belassen, zur Freigabe`, `zuletzt: nichts zu beheben · 1 Widerspruch für dich`). Seine Schaltflächen warten auf eine erste Prüfung. |
| `► schreiben`, `► los` (Optimieren) | Die Genehmigung, auf die der letzte Schritt des Optimierers wartet: `► schreiben` nach einem Plan, der „aufteilen“ sagt, nach einer Liste von Änderungen oder nach Funden, die so belassen werden, wie sie sind; `► los` für den vollen Durchgang, der bei seiner Schätzung angehalten hat. Sie pulsiert. |
| `Lernen  ● schreibt selbst  ○ schlägt erst vor` | Der Lernmodus. Ein Druck ändert die Zeile der Richtlinie. Gezeigt, sobald das Projekt eine Richtlinie hat. |
| `Größenlimit des Kerns  − 15 KB +` | Das Größenlimit des Kerns. Ein Druck ändert die Zeile der Richtlinie. Abgeblendet und keine Schaltfläche, solange die Richtlinie keine solche Zeile hat. |
| `Größenlimit einer Themendatei  − 25 KB +` | Dasselbe für eine Themendatei. |

- **Eine Skill-Schaltfläche drücken:**
  - Solange Claude arbeitet, zeigt die Zeile `‖ eingereiht`.
  - Wenn der Lauf startet, zeigt die Zeile einen Spinner, bis sein Ergebnis erscheint.
- **Die Zeichen:**
  - was gedrückt werden kann, ist cyan;
  - `●` markiert den genutzten Wert und `○` einen anderen Wert;
  - `▲` heißt, dass etwas einen Blick braucht.
- **Unter jedem Skill** sagt eine Zeile, was er mit den Dateien macht: `liest nur: …` (Prüfen), `schreibt in AGENTS.md/AI/; ► vorschlagen fragt erst` (Lernen), `teilt zu große Dateien oder ordnet; ► schreiben` und `► voll: nur Wortlaut · ≈ $… · lohnt sich selten` (Optimieren), `Vorschlag, dann ► schreiben; überschreibt nie` (Init).
- **Was pulsiert**, immer nur eines: `► schreiben` oder `► los` des Optimierers, solange sein letzter Schritt auf dich wartet; sonst `► planen` bei einem Urteil „aufteilen“, `► ordnen` bei „aufräumen“ (außer wenn nur Widersprüche übrig sind, die nur du klären kannst), dann `► planen`, wo eine Themendatei über ihrem Größenlimit liegt. Sobald der Optimierer auf die Prüfung geantwortet hat, ruht er bis zur nächsten Prüfung. Solange Claudes Runde läuft, pulsiert nichts: ein Druck würde nur in der Warteschlange warten. `► voll` pulsiert nie: es lohnt sich selten.
- **Solange die Wissensbasis nicht eingerichtet ist** (ein Kern mit einer Richtlinie), steht ein Block `Erste Schritte` an der Stelle der Skills:
  - nummerierte Schritte: `► Init`, dann Prüfen, Lernen und Optimieren, abgeblendet und mit `nach Init` markiert, ohne Schaltfläche, bis Init den Rahmen geschrieben hat;
  - der Schritt, der dran ist, pulsiert, und ein Hinweis in Worten daneben sagt es: `← hier beginnen` neben `► Init`, dann `← wenn Claude vorgeschlagen hat` neben `► schreiben`;
  - unter `► Init`, was dem Rahmen fehlt (`fehlt: …`); ein Projekt ganz ohne Wissensbasis sagt „Noch wird nichts in jede Sitzung geladen.“ über dem Block;
  - der Lernmodus und die Größenlimits erscheinen, sobald Init die Richtlinie geschrieben hat.
  - Getippt läuft jeder Skill weiterhin: der Block führt nur.
  - Sobald der Rahmen eingerichtet ist, zeigt sich die Seite vollständig, und `► schnell` pulsiert mit `← als Nächstes: ein erstes Urteil` bis zur ersten Prüfung.
  - Bei ausgeschalteter Option Bewegung pulsiert nichts; die Hinweise bleiben.

**Ihre Optionen** stehen am Fuß der Seite. Sie stehen auch in `/config`, als „Wissensbasis: …“.

| Option | Standard | |
|---|---|---|
| Prüfen mit | `script` | Wie die Prüfung zählt, wenn eine Schaltfläche sie startet: `script` (Node; exakt, weniger Tokens) oder `model` (ohne Node; mehr Tokens, weniger exakt). `off` zeigt keine Live-Zahlen auf der Seite, nur die des letzten Berichts, und führt keine Automatik aus. |
| Automatik | an | Zählt die Zahlen der Seite einmal neu, wenn eine Sitzung startet, nach einer Runde, die eine Datei der Wissensbasis bearbeitet hat, und per Timer. Ein Problem setzt ein gelbes `▲` neben `t`. Sie liest nur Dateien und kostet keine Tokens. |
| Timer | 10 Minuten | Bei eingeschalteter Automatik zählt sie zusätzlich alle so viele Minuten (0, 5, 10 oder 30), damit auch eine Änderung in einem anderen Editor erscheint. |
| Auto-Prüfung | aus | Bei eingeschalteter Automatik startet der Mod bei einem neuen Problem selbst `► schnell`. Das geschieht einmal je Zustand der Wissensbasis, wenn Claude untätig ist. **Es kostet Tokens**: etwa $0.2–0.6 mit Claude Opus 5.5 zu API-Preisen. |
| Auto-Lernen | aus | Nachdem die Unterhaltung komprimiert wurde, startet der Mod das Lernen am Ende der Runde, einmal je Komprimierung. **Es kostet Tokens.** Solange es aus ist, sagt ein `▲` nach einer Komprimierung, dass sich das Lernen lohnen könnte. |

## Sicherheit

- **Eine Sicherung vor jedem Schreiben.** Init, das Lernen, der Optimierer und die zwei Einstellungen der Seite sichern zuerst die Dateien, die sie ändern werden, nach `AI/.kb/backup-<time>/`. Anweisungsdateien sind oft nicht committet oder ignoriert, daher kann man sich nicht darauf verlassen, dass git sie zurückbringt. Ein Lauf, der nichts geändert hat, entfernt seine Sicherung.
- **Eine Wache nach jedem Schreiben.** Init und das Lernen vergleichen die Zeilen der Dateien vorher und nachher.
  - **Bei Init sind das Fehler:**
    - eine entfernte oder ersetzte Zeile (eine in eine andere Datei verschobene Zeile ist in Ordnung);
    - ein im Text gebliebener Platzhalter;
    - eine Themendatei, die in der Karte fehlt;
    - ein Rahmen, dem ein Teil fehlt.
  - **Beim Lernen sind das Fehler:**
    - eine entfernte Entscheidung eines Menschen;
    - eine Themendatei ohne Zeile in der Karte.
  - **Eine Korrektur ist erlaubt** und wird für das Log aufgelistet.
  - **Die Aufteilung des Optimierers** wird gehalten wie Init (eine Zeile darf wandern, nie verschwinden), sein Aufräumen wie das Lernen. Bei einem Fehler macht er das Schreiben selbst rückgängig.
  - **Was mit einem Fehler geschieht:** der Skill behebt ihn aus der Sicherung und führt die Wache erneut aus.
- **Enge Berechtigungen.** Jeder Skill darf nur diese Dateien schreiben:
  - die Prüfung: `AI/.kb/`;
  - Init und das Lernen: `CLAUDE.md`, `AGENTS.md` und `AI/`;
  - und Init zusätzlich `.gitignore`;
  - der Optimierer: `AI/.kb/` (seine Antworten); sein Skript ändert die Wissensbasis nur in einem `write`-Schritt, den du verlangt hast.
  - Alles andere ist nicht vorab genehmigt: dafür gelten die üblichen Berechtigungsregeln von Claude Code.
- **Die Seite schreibt eine Datei:** die zwei Zeilen der Richtlinie, auf einen Druck, nach einer Sicherung.
- **Nie:** ein Commit, ein Push, eine Änderung am Code oder das Ausführen eines Builds oder Tests.

## Voraussetzungen

- **Claude Code 2.1.328 oder neuer**, mit installiertem Mod.
- **Node.js 22.18 oder neuer** für die Skripte der Skills, die TypeScript direkt ausführen. Ohne es:
  - bietet die Prüfung ihren Modellmodus an;
  - machen Init und das Lernen ohne das Skript weiter. Sie sichern weiterhin jede Datei zuerst, aber es gibt keine Wache und keinen aufgezeichneten Zustand, und sie sagen das.
- Die Skills sind schlichte Agent-Skills. GitHub Copilot CLI hat sie in einem Test geladen, unterstützt wird aber nur Claude Code.

## Kosten und Daten

- **Ein Lauf ist eine gewöhnliche Runde deiner Sitzung, auf ihrem Modell.** Er kostet Tokens zu API-Preisen oder zählt bei einem Abonnement gegen die Nutzungslimits deines Tarifs.
- **Was Läufe in unseren Tests kosteten.** Das sind gemessene Beispiele, keine Versprechen: November 2026, Claude Opus 5.5, API-Preise, eine Handvoll Projekte.
  - ein Init: $0.6–1.0;
  - ein Lernen: $0.25–0.8;
  - eine schnelle Prüfung: $0.2–0.6;
  - ein Plan des Optimierers: $0.6–0.75; ein Aufräumen: etwa $0.25; ein `write`-Schritt: $0.15–0.45 (die Runde; das Verschieben selbst ist ein Skript);
  - ein voller Durchgang: etwa $3–6 für 115 KB.
- **Die Automatik und ihr Timer lesen nur Dateien und kosten keine Tokens.** Nur Auto-Prüfung und Auto-Lernen starten von selbst Läufe, und beide sind standardmäßig aus.
- **Was gelesen wird:**
  - die Dateien des Projekts;
  - für das Lernen und die geschätzte Ersparnis die lokalen Transcripts von Claude Code für dieses Projekt (`~/.claude/projects/<project>/`);
  - für den Plan des Optimierers der Text der neuesten Anfragen in diesen Transcripts (höchstens 30, jede auf 400 Zeichen gekürzt) als seine Stichprobe. Er geht wie jede Datei, die Claude liest, an das Modell deiner Sitzung; sein Bericht enthält nur Zahlen.
- **Was deinen Rechner verlässt:** nichts über die eigenen Modellaufrufe deiner Claude-Code-Sitzung hinaus. Siehe [PRIVACY.md](../PRIVACY.md).

## Was noch fehlt

- **Die Bilanz des Optimierers ist eine Schätzung.** Seine 4 Runden je Lesen wurden an zwei Projekten kalibriert, und seine Stichprobe ist das Urteil des Modells, welche Dateien jede Aufgabe lesen würde. Nach einer Aufteilung zeigt der Abschnitt „Topic file reads“ der Prüfung die tatsächlichen Lesezugriffe.
- **Eine Themendatei wird nur an ihren Überschriften geteilt.** Ein Abschnitt über dem Größenlimit ohne Unterabschnitt lässt sich nicht teilen und bleibt ganz; gliederst du ihn von Hand in Unterabschnitte, kann ein späterer Plan ihn aufteilen.
- **Die Aufteilung einer Themendatei dient mehr ihrem Größenlimit als den Tokens.** Eine Themendatei wird nur bezahlt, wenn eine Aufgabe sie liest, daher ist ihre Schätzung nur ein Anhaltspunkt: bei unserem zweiten Projekt war die Schätzung für jede vorgeschlagene Aufteilung ein kleiner Verlust.
- **Die Schwellen und die Standard-Größenlimits sind Erfahrungswerte.** Sie stammen von einer Handvoll Projekte, von einem leeren bis zu einem, dessen Kern über 50 KB gewachsen war.
- **Der Modellteil einer Prüfung kann sich von Lauf zu Lauf unterscheiden.** Der Teil des Skripts ist exakt.
