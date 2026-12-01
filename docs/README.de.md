# Agent Tree // Forge

**Alles sehen. Jeden Agenten steuern. Weniger Tokens ausgeben.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#installation)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#installation)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#installation)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#im-einsatz)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#benutzung)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#wie-es-sich-verhält)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#im-einsatz)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#benutzung)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#wissensbasis)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#token-diät)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Deine Kommandozentrale für Claude Code.*

Echtzeit-Beobachtbarkeit · Interaktive Agentenverwaltung · Native Terminal-Integration

**Agent Tree // Forge** ist ein Mod (ein Plugin) für [Claude Code](https://claude.com/claude-code), das seinem Terminal ein Live-Seitenpanel hinzufügt. Das Panel zeigt alles, was die aktuelle Sitzung ausführt, als einen Baum: die Hauptunterhaltung, jeden Subagenten und jeden Workflow-Lauf sowie die Aufrufe des Advisors. Jeder kommt mit seinem Modell, Effort, Status, aktuellen Tool und Kontextverbrauch, unter einer Kopfzeile mit dem Kontext der Sitzung, den Nutzungslimits und den Kosten.

**Wofür es gut ist**

**Sieh, wo deine Tokens bleiben. Dann gib weniger davon aus.**

In einer langen Sitzung mit Claude Code bezahlt jede Anfrage erneut für alles, was sie mitträgt: die Anweisungen des Projekts, die Liste der Tools und die ganze Unterhaltung. Agent Tree // Forge zeigt, wohin das Geld geht, und streicht, was nicht gebraucht wird.

| Funktion | Was sie uns gespart hat | Ihr Preis |
|---|---|---|
| [Wissensbasis](#wissensbasis): ein kleiner Kern; den Rest liest nur die Aufgabe, die ihn braucht | **20% der Kosten** über eine Woche echter Arbeit ($123 von $604) | die Läufe der Skills, wenn du sie startest |
| [Komprimierung ab einer Schwelle](#komprimierung-ab-einer-schwelle): bei einem 1M-Fenster kommt die Komprimierung bei 50% von selbst | **15–18% der Kosten der Hauptunterhaltungen** beim Nachspielen echter Transcripts (eine Obergrenze) | ein Zusammenfassungsaufruf (bei uns etwa $0.41, von 452k Tokens auf 17k) |
| [Token-Diät](#token-diät): lässt auf einen Druck weg, was das Projekt nie nutzt | **etwa 4.8k Tokens weniger in jeder Anfrage**, bei uns etwa $9 pro Woche | nichts: sie ruft kein Modell auf |

Die drei kürzen verschiedene Teile einer Anfrage (die Anweisungen, die Unterhaltung, die Liste der Tools), wirken also nebeneinander, aber ihre Anteile beziehen sich auf verschiedene Summen und lassen sich nicht addieren. Die Zahlen stammen aus unserer eigenen Arbeit, und deine können abweichen: deshalb rechnet der Optimierer der Wissensbasis zuerst aus der eigenen Arbeit deines Projekts aus, ob sich eine Aufteilung lohnt. Jede Messung ist öffentlich, mit ihrer Methode, ihren Kosten und ihren Fehlern: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.de.md).

**Sehen und steuern**
- **Was Claude tut, live:** jeder Agent, Subagent und Workflow-Lauf in einem Baum, mit seinem Modell, Effort, Status und dem Tool, das er gerade ausführt.
- **Der Verbrauch auf einen Blick:** das Kontextfenster, die 5-Stunden- und 7-Tage-Nutzungslimits mit ihren Reset-Zeiten, die geschätzten Kosten und die Aufrufe des Advisors.
- **Steuern vom Panel aus:** das Modell, den Effort oder den Advisor der Sitzung wechseln, wählen, was neue Subagenten bekommen, einen laufenden Agenten auf ein anderes Modell umstellen, einem Agenten eine Nachricht senden oder auf einen Druck komprimieren.
- **Ein festgefahrener Agent:** `↻3` neben einem Agenten, wenn derselbe Fehler dreimal wiederkam, sodass du es siehst, bevor er weitere Tokens verbrennt.
- **Die Anweisungen des Projekts, aktuell gehalten:** Skills, die die Wissensbasis, die Claude Code in jede Sitzung lädt, einrichten, prüfen und aus der Arbeit selbst erweitern.

**Wo und womit**
- Claude Code 2.1.328 oder neuer, in seiner Terminal-Oberfläche, unter Windows, macOS oder Linux. Es läuft auf der Mods-API von Claude Code, die ein früher Zugang ist und sich zwischen Versionen ändern kann.
- Das Panel dockt im Vollbildmodus neben dem Chat an, wenn das Terminal breit genug ist (etwa 110 Spalten); sonst öffnet es `/tree` (siehe [Das Panel erscheint nicht?](#das-panel-erscheint-nicht-tippe-tree)).
- Seine Oberfläche spricht 24 Sprachen. Es gibt sie im Sci-Fi-Look, dem Forge HUD, oder in einem klassischen, mit optionalen Tönen und Benachrichtigungen.

Es beobachtet und ändert nichts, es sei denn, du wählst im Panel etwas aus (ein Tool, das die Token-Diät weglässt, ebenfalls nur auf deinen Druck). Es macht keine eigenen Modellaufrufe: die Skills der Wissensbasis und `/compact` laufen in deiner Sitzung, wenn du sie drückst, wenn der Mod an der Schwelle komprimiert (standardmäßig an; ein Schalter schaltet es aus), oder, mit einer von zwei Optionen, die standardmäßig aus sind, wenn der Mod einen Skill startet. Sein einziger Netzwerkaufruf ist eine tägliche Prüfung auf sein eigenes Update, die du abschalten kannst (siehe [Updates](#updates) und [PRIVACY.md](../PRIVACY.md)).

---

## Inhaltsverzeichnis

- [Was ist neu?](#was-ist-neu)
- [Im Einsatz](#im-einsatz)
- [Installation](#installation)
  - [Das Panel erscheint nicht? Tippe `/tree`](#das-panel-erscheint-nicht-tippe-tree)
- [Wie es sich verhält](#wie-es-sich-verhält)
- [Aussehen und Ton](#aussehen-und-ton)
- [Benachrichtigungen unter Windows](#benachrichtigungen-unter-windows)
- [Benutzung](#benutzung)
- [Optionen](#optionen)
  - [Global oder nur diese Sitzung](#global-oder-nur-diese-sitzung)
- [Updates](#updates)
- [Wissensbasis](#wissensbasis)
- [Token-Diät](#token-diät)
- [Komprimierung ab einer Schwelle](#komprimierung-ab-einer-schwelle)
- [Token-Optimierung](#token-optimierung)
- [Entwickeln](#entwickeln)
- [Schlüsselwörter](#schlüsselwörter)
- [Das Projekt unterstützen](#das-projekt-unterstützen)
- [Lizenz](#lizenz)

---

## Was ist neu?

Was sich in jeder Version geändert hat, die neueste zuerst, steht in [RELEASE_NOTES.md](RELEASE_NOTES.de.md). Die Anleitungen zu den Skills der Wissensbasis, zur Token-Diät und zur Seite des Kontexts liegen ebenfalls in [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.de.md), [TOKEN_DIET.md](TOKEN_DIET.de.md), [CONTEXT.md](CONTEXT.de.md), und wie wir messen, was sie sparen, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.de.md).

## Im Einsatz

**Video.** Ein kurzes Video mit englischem Kommentar zeigt den Agentenbaum bei der Arbeit. Ein Klick auf das Bild öffnet es auf YouTube. Die Wissensbasis, die Token-Diät und die Seite des Kontexts haben je ein Video in ihrem eigenen Abschnitt weiter unten.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: der Agentenbaum, 1 Minute 24 Sekunden"></a></p>

**Der Baum** (1:24). Jeder Agent in einem Baum, die Kopfzeile, ein Agent, der auf Genehmigung wartet oder an einem Fehler hängt, Steuerung aus dem Panel, ein Workflow-Lauf.

<p align="center"><img src="hud-working.gif" width="588" alt="Das Forge HUD, während Claude arbeitet: die Kopfzeile mit Modell, Kontext, Limits und Advisor; der Agentenbaum mit einem Kometen, der seine Linien hinunterläuft; das Log, das seine neueste Zeile tippt"></p>

**Während Claude arbeitet.** Die Kopfzeile fasst die Sitzung zusammen: das Modell und den Effort, den Füllstand des Kontexts, die Nutzungslimits und den Advisor. Darunter ist jeder Agent eine Zeile mit seinem Modell, seinem aktuellen Tool und seinem Kontextverbrauch, und ein Komet läuft die Linien des Baums hinunter. Ein Agent, der immer wieder in denselben Fehler läuft, bekommt ein gelbes `↻` und die Zahl (hier der Explorer, `↻4 · gleicher Fehler 4×`). Das Log am Fuß tippt ein, was gerade geschehen ist.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Ein Auswahlpanel, das sich unter der Kopfzeile entfaltet: das Modell der Sitzung, das genutzte leuchtet"><br><b>Auswahlpanels.</b> Ein <code>▾</code> öffnet ein Panel unter der Kopfzeile: das Modell, den Effort oder den Advisor der Sitzung oder was neue Subagenten bekommen. Eine Auswahl führt denselben Befehl aus, den du tippen würdest (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), und die Kopfzeile zeigt sie als ausstehend, bis sie wirkt.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Das Nachrichtenpanel am Fuß des Panels: eine Effort-Zeile und eine Nachricht, die an einen Agenten getippt wird"><br><b>Eine Nachricht an einen Agenten.</b> Das <code>✎</code> in der Zeile eines Agenten öffnet ein Nachrichtenpanel am Fuß des Panels. Ein laufender Agent liest die Nachricht bei seinem nächsten Schritt, und ein fertiger wird mit ihr fortgesetzt, mit dem Effort, der über dem Feld gewählt ist.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Ein Workflow-Lauf als eine Zeile mit seinen Agenten darunter und einem Squad-Balken ihrer Zustände"><br><b>Workflow-Läufe.</b> Ein Workflow-Lauf ist eine Zeile: sein Name, seine nach Zustand gezählten Agenten, seine Zeit und ein Squad-Balken ihrer Zustände. Seine arbeitenden Agenten hängen darunter, und ein Druck auf die Zeile zeigt alle.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Ein leerer Baum mit einem Radar, das neben den Worten Noch keine Subagenten kreist"><br><b>Ein leerer Baum.</b> Bis der erste Subagent startet, kreist ein Radar neben „Noch keine Subagenten.“ Die Kopfzeile und das Log funktionieren wie immer.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="Die Seite der Wissensbasis: was jede Sitzung lädt, das Urteil der letzten Prüfung, die Schaltflächen der Skills und die Optionen; eine schnelle Prüfung wartet auf die Runde, läuft und ändert das Urteil zu so lassen"><br><b>Die Seite der Wissensbasis.</b> <code>t</code>, dann <code>Wissensbasis</code>: was jede Sitzung lädt, das Urteil der letzten Prüfung und was sich geändert hat, mit einer Schaltfläche für jeden Skill. Hier wartet <code>► schnell</code> auf das Ende von Claudes Runde, läuft, und sein Urteil wechselt von „von Hand aufräumen“ zu „so lassen“.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="Die Token-Diät: vier neue Vorschläge auf der Optimierungsseite, dann ihre Seite; ein Server und ein Tool werden weggelassen, und das Tool wird zurückgeholt"><br><b>Die Token-Diät.</b> <code>t</code>, dann <code>Token-Diät</code>: was jede Anfrage mitträgt, das das Projekt nie nutzt. Hier zeigt die Optimierungsseite <code>▲ 4 neue</code>; auf der Seite werden ein MCP-Server und ein eingebautes Tool mit <code>► weglassen</code> weggelassen, und das Tool wird mit <code>↺ zurückholen</code> zurückgeholt.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="Die Startsequenz: der Titel tippt sich ein, die Systeme melden OK, dann zeichnet sich das Panel selbst"><br><b>Der Start.</b> Beim ersten Öffnen des Panels fährt das Forge HUD hoch: der Titel tippt sich ein, die Systeme melden sich, dann zeichnet sich das Panel selbst. Die Option Bewegung oder die Einstellung zur reduzierten Bewegung von Claude Code stellt diesen und jeden anderen Effekt ruhig.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Installation

Aus einem Terminal:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

In einer Sitzung:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Das Panel erscheint nicht? Tippe `/tree`

Das Panel öffnet sich nur beim Start einer Sitzung von selbst, im Vollbildmodus von Claude Code, in einem Terminal von etwa 110 Spalten Breite oder mehr. Anderswo zeigt sich zunächst nichts, und das ist zu erwarten:

- **Tippe `/tree` im Prompt.** Es öffnet das Panel: neben dem Chat in einem breiten Vollbild-Terminal, sonst inline über dem Prompt. `/tree close` schließt es, und `/tree` holt es zurück.
- **Gerade in einer laufenden Sitzung installiert?** Führe zuerst `/reload-plugins` aus oder starte Claude Code neu, damit der Mod geladen wird.
- **Kein `/tree`-Befehl?** Wenn ein anderes Plugin den Namen schon nutzt, lautet der Befehl des Mods `/forge-tree`.
- **Beim Start öffnen** (eine Option, standardmäßig an; `o` im Panel oder `/config`) entscheidet, ob es sich überhaupt von selbst öffnet.

## Wie es sich verhält

Der Mod beobachtet. Er ändert nur etwas, wenn du es im Panel wählst:
- das Modell, den Effort oder den Advisor der Sitzung (er führt `/model`, `/effort` oder `/advisor` für dich aus, als getippt);
- das Modell und den Effort, die neue Subagenten bekommen, für die Sitzung;
- das Modell eines laufenden Subagenten, ab seiner nächsten Anfrage;
- eine Nachricht, die du aus dem Panel an einen Agenten sendest, und den Effort, mit dem sie geht;
- die eigenen Optionen des Mods, auf seiner Optionsseite (so, wie `/config` sie setzt);
- eine Komprimierung der Unterhaltung, sobald du sie in ihrem Panel bestätigst (er führt `/compact` aus, als getippt; eine laufende Runde hält sie bis zu ihrem Ende zurück);
- eine Komprimierung an der Schwelle, die du setzt, mit eingeschaltetem Schalter `Selbst` (standardmäßig an; ausgeschaltet kommt stattdessen ein Hinweis; siehe [Komprimierung ab einer Schwelle](#komprimierung-ab-einer-schwelle));
- ein Skill der Wissensbasis, über das `►` seiner Seite (er führt den Skill aus, als getippt);
- die zwei Einstellungen der Richtlinie der Wissensbasis eines Projekts (`AI/README.md`): der Lernmodus und die Größenlimits, jeweils mit einer Sicherung zuvor.

Nur drei Optionen lassen den Mod etwas selbst starten: zwei einen Skill der Wissensbasis, beide standardmäßig aus (siehe [Wissensbasis](#wissensbasis)), und eine eine Komprimierung, standardmäßig an (siehe [Komprimierung ab einer Schwelle](#komprimierung-ab-einer-schwelle)). Jeder andere Hook reicht sein Ereignis unverändert weiter, ebenso ein Fehler im Mod.

## Aussehen und Ton

Es gibt es im Sci-Fi-Look, dem **Forge HUD**: eine Titelleiste mit einer Statuslampe, beschriftete Schienen zwischen den Gruppen, LED-Balken, die Hauptsitzung als violetter Kern an der Wurzel des Baums, Panels in Eckklammern, eine Neonpalette und eine marineblaue Platte bei dunklem Thema. Und es bewegt sich: ein Komet läuft jede Linie des Baums hinunter, der Kern schlägt, solange Claude arbeitet, neue Log-Zeilen tippen sich selbst ein, der Name eines neuen Agenten materialisiert sich, ein fertiger blitzt auf, ein fehlgeschlagener glitcht, Panels entfalten sich, eine Scan-Linie zieht vorbei, ein Radar kreist über einem leeren Baum, und das Panel fährt beim ersten Öffnen hoch. Der klassische Look ist eine Option entfernt, und die Option Bewegung stellt alles ruhig. Es kann auch **Sci-Fi-Töne** für das Geschehen abspielen: ein Advisor-Aufruf, ein Agent, der startet, fertig wird, fehlschlägt oder wartet, das Ende einer Runde, ein roter Alarm, der Kontext, der die Schwelle der Komprimierung erreicht, das Hochfahren des Panels. Sie sind standardmäßig an, bis auf den Advisor-Aufruf und den Start eines neuen Agenten; jeder hat seinen eigenen Schalter.

Es sendet auch **Benachrichtigungen** über den eigenen Benachrichtigungskanal von Claude Code, sodass sie dich auch abseits des Terminals erreichen: wenn ein Agent auf dich wartet, ein Agent oder ein Workflow-Lauf fehlschlägt, ein Workflow-Lauf fertig wird, die Hauptantwort auf deinen Prompt fertig ist (nicht, wenn du sie mit Esc gestoppt hast, und nicht bei einer Runde, die eine Hintergrundaufgabe geweckt hat) oder ein roter Alarm aufkommt. Eine Art kommt höchstens alle 10 Sekunden (die Einstellung Abstand auf der Benachrichtigungsseite: aus, 5, 10, 20, 30 oder 60 Sekunden); was in der Zwischenzeit kommt, wird in die nächste zusammengeführt. In der Claude-Desktop-App erscheint eine Benachrichtigung nur, wenn du nicht innerhalb von 20 Sekunden zur Sitzung zurückgekehrt bist (oder dem Abstand, wo der kürzer ist); ein Terminal zeigt sie sofort, soweit sein Benachrichtigungskanal es erlaubt. Wo Claude Code im Terminal keinen Kanal hat (etwa Windows Terminal), zeigt der Mod sie unter Windows selbst als Windows-Benachrichtigung (siehe [Benachrichtigungen unter Windows](#benachrichtigungen-unter-windows)). Sie sind standardmäßig an, und jede hat ihren eigenen Schalter; die Benachrichtigungsseite zeigt, was aus der letzten wurde.

## Benachrichtigungen unter Windows

Claude Code sendet eine Benachrichtigung über den Kanal, den seine Einstellungen nennen (`/config` → Notifications). Bleibt er auf `auto`, findet dieser Kanal im Windows Terminal nichts, sodass dort von selbst keine Benachrichtigung erschiene. In diesem Fall zeigt der Mod seine Benachrichtigungen selbst:

- **Als Windows-Benachrichtigung**, über Windows PowerShell, das mit Windows 10 und 11 kommt (kein Modul zu installieren). Windows führt sie unter **Windows PowerShell** auf, mit dem Titel `Agent Tree // Forge`.
- **Lautlos**, da die eigenen Töne des Mods für sie sprechen (bei eingeschaltetem Ton).
- **Eine je Art** im Info-Center: eine neuere ersetzt die ältere, sodass sie sich nicht stapeln.
- **Sofort**: ein Terminal kennt kein „nur, wenn du weg bist“, daher bringt mit den Standardschaltern das Ende jeder Hauptantwort auch eine. Jedes Ereignis lässt sich auf der Benachrichtigungsseite ausschalten (`o`, dann `Benachrichtigungs-Ereignisse`).
- **Nur, wo Claude Code keinen Kanal hat**: nie, wenn du Benachrichtigungen in Claude Code ausgeschaltet hast, und nie, wenn du dort einen Kanal gewählt hast, etwa die Terminal-Glocke.
- **Windows entscheidet, ob das Banner erscheint**: bei „Nicht stören“ oder wenn Benachrichtigungen für Windows PowerShell ausgeschaltet sind, landet sie nur im Info-Center.

Die Benachrichtigungsseite zeigt unter ihrer Überschrift, was aus der letzten wurde (`zuletzt: ✓ als Windows-Benachrichtigung gesendet`, oder warum nichts gezeigt wurde), und `►` dort sendet sofort einen Test jedes Ereignisses.

## Benutzung

- Im Vollbildmodus öffnet sich das Panel beim Start einer Sitzung neben dem Chat, wenn das Terminal breit genug ist (etwa 110 Spalten oder mehr).
- Sonst, oder nach dem Schließen, öffne es mit `/tree`. Schließe es mit `/tree close`.
- Drücke `ctrl+x tab`, um das Panel zu fokussieren. Dann:
  - `↑` / `↓` bewegen zwischen den Schaltflächen des Panels (eine Agentenzeile hat zwei oder drei: die Zeile, `✎` und das Modell eines laufenden Agenten).
  - `Enter` oder ein Klick öffnet das Transcript eines Agenten in der Hauptansicht.
  - Die Zeile `main` führt zurück zur Unterhaltung.
  - `f` zeigt oder verbirgt beendete Agenten.
  - `l` zeigt oder verbirgt das Log. `f` und `l` werden für die nächsten Sitzungen gemerkt.
  - `o` öffnet die Optionsseite: jede Option des Mods, mit einem Druck umgeschaltet oder gestuft (`an`/`aus`, `− 5 +`), und die Sprache. Die Auswahl landet in den Einstellungen von Claude Code, wie `/config` sie speichert, für jede Sitzung. Ihre Zeile `Ton-Ereignisse ▸` öffnet die Tonseite: jeder Ton mit `►`, um ihn jetzt zu hören, und seinem eigenen Schalter. Ihre Zeile `Benachrichtigungs-Ereignisse ▸` öffnet die Benachrichtigungsseite: jede Benachrichtigung mit `►`, um jetzt einen Test zu senden (ein Toast sagt, ob er hinausging und über welchen Kanal), und ihrem eigenen Schalter.
  - `t` öffnet die Optimierungsseite, eine Zeile für jeden Weg, weniger Tokens auszugeben. `Wissensbasis` öffnet die Seite der Wissensbasis (siehe [Wissensbasis](#wissensbasis)) und `Kontext` die Seite des Kontexts: jetzt komprimieren, und die Schwelle, ab der das Panel sagt, dass sich Komprimieren lohnt (siehe [Komprimierung ab einer Schwelle](#komprimierung-ab-einer-schwelle)). Ein gelbes `▲` neben `t` sagt, dass eine von ihnen einen Blick braucht.
  - `h` öffnet die Legende; sie sagt auch, wie man das Panel schließt (`/tree close`) und wieder öffnet (`/tree`). Auf einer Seite (Optionen, Töne, Benachrichtigungen, Optimierungen, Wissensbasis, Kontext) öffnet `h` die eigene Hilfe dieser Seite, die jede ihrer Zeilen und Schaltflächen erklärt.
  - Eine Hilfe oder Seite, die höher ist als das Panel, wird geblättert: `j` geht eine Seite nach unten, `k` eine nach oben, und die Zeile `▲  ▼  9–16 / 34` über den Tasten tut dasselbe. Nichts wird ausgelassen.
  - Auf den Seiten ist, was gedrückt werden kann, cyan: `►` führt jetzt etwas aus, `●` markiert den genutzten Wert, und `○` einen anderen, den ein Druck wählt.
- `▾Opus 5.5 · ▾xhigh` in der zweiten Zeile: drücke das Modell oder den Effort, um in einem Panel unter der Kopfzeile ein anderes zu wählen. Das Panel führt `/model` oder `/effort` für dich aus, sodass Claude Code die Wahl auch als Standard für neue Sitzungen speichert, wie wenn du sie tippst. Bis sie wirkt, zeigt die Zeile sie als ausstehend (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: drücke es, um den Advisor zu wählen (Fable, Opus, Sonnet) oder auszuschalten; das Panel führt `/advisor` für dich aus.
- `▾47%` in der Kontextzeile: drücke es, um die Unterhaltung zu komprimieren. Ein Panel unter der Kopfzeile sagt, was die Komprimierung liest, und bittet dich um Bestätigung (`► jetzt komprimieren`); das Panel führt dann `/compact` für dich aus. Solange Claude arbeitet, wartet es auf das Ende der Runde (`‖ eingereiht`), dann sagt die Zeile `komprimiert`. Wo der Kontext die Schwelle der Komprimierung erreicht hat, pulsiert das `▾` (siehe [Komprimierung ab einer Schwelle](#komprimierung-ab-einer-schwelle)).
- `Agenten  Modell: ▾auto   Effort: ▾auto`: was neue Subagenten bekommen, nur diese Sitzung. Ein hier gewähltes Modell gilt auch dort, wo Claude ein anderes verlangt (nicht für Forks, fortgesetzte Läufe oder Workflow-Agenten). Ein hier gewählter Effort geht mit jeder Anfrage der Subagenten, die danach starten; Agenten, die schon arbeiten, behalten ihren. Ein `/resume` bringt die Wahl der Sitzung zurück.
- `▾Haiku 5.5 · low` in der Zeile eines laufenden Subagenten: drücke das Modell, um diesen Agenten ab seiner nächsten Anfrage auf ein anderes umzustellen (`auto` gibt ihm sein eigenes zurück). Ein neues Modell liest den Kontext des Agenten zu seinem eigenen Preis erneut. Der Rest der Zeile öffnet weiterhin das Transcript des Agenten. Der Effort eines laufenden Agenten lässt sich nicht umstellen: Claude Code behält die Stufe, mit der sein Lauf begann.
- `✎` in der Zeile eines Agenten: schreibe diesem Agenten eine Nachricht. Ein umrahmtes Panel öffnet sich am Fuß des Panels, mit dem Effort, mit dem sie gesendet wird (`auto` behält den eigenen des Agenten), und darunter einem Feld von drei Zeilen, das scrollt (`↑` / `↓` bewegen darin); `Enter` sendet, `Shift+Enter` beginnt eine neue Zeile, `×` schließt. Ein laufender Agent liest sie bei seiner nächsten Anfrage; ein fertiger wird mit ihr fortgesetzt. Das Log vermerkt jede gesendete Nachricht; eine, die nicht zugestellt wurde, hält das Panel offen und sagt, warum. Was du getippt hast, bleibt erhalten, während das Panel geschlossen ist.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` ist ein Workflow-Lauf: eine Zeile für den ganzen Lauf, mit seinem Namen, wann er begann (wo Platz ist), wie viele Agenten er startete und wo sie stehen, und seiner Zeit. Darunter sind die Agenten, die arbeiten, warten oder fehlgeschlagen sind; die beendeten werden nur gezählt. Drücke die Zeile, um alle ihre Agenten zu zeigen, und erneut, um sie einzuklappen (`f` zeigt die jedes Laufs). Die Beschreibung des Workflow-Skripts steht in der Zeile darunter. Das Log vermerkt, wann ein Lauf beginnt und wie er endet, nicht jeden seiner Agenten. Die Agenten eines Laufs nehmen keine Nachricht und keinen Modellwechsel an: in einem Test erreichte eine an einen gesendete Nachricht nicht den Workflow, sondern startete danach einen zweiten Lauf dieses Agenten.
- `+ n weitere` am Fuß des Baums, wo das Panel nicht jeden Agenten fassen kann: drücke es, um durch den ganzen Baum zu blättern, eine Zeile ein Agent, wobei die Kopfzeile und die Tasten an ihrem Platz bleiben. `▲` und `▼` blättern um (jede Seite behält die letzte Zeile der vorigen), `×` geht zurück. Sobald wieder alles passt (ein höheres Panel, Agenten, die fertig werden), geht das Panel von selbst zurück.
- `▾en` am Ende der obersten Zeile ist die Sprache des Panels. Drücke es (ein Klick oder `ctrl+x tab`, die Pfeile und `Enter`) und wähle eine von 24 im Panel, das sich unter der Kopfzeile öffnet: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. Die Wahl gilt für jede Sitzung. Bis du wählst, folgt das Panel der Einstellung `language` von Claude Code, dann der Anzeigesprache des Systems, sonst Englisch.

| Zeichen | Bedeutung |
|---|---|
| `⠹` | läuft (der Spinner wird in der Farbe des Modells gezeichnet) |
| `✓` | fertig (grün) |
| `✗` | fehlgeschlagen |
| `■` | gestoppt (gelb) |
| `◌` | startet (in der Farbe des Modells) |
| `‖` | wartet |
| `○` | inaktiv (in der Farbe des Modells) |
| `◆` | Advisor-Aufruf (ein Tool auf dem Server; Claude entscheidet, wann er ihn aufruft). Gleich unter der Kontextzeile zeigt der Block des Advisors sein Modell, wie viele Aufrufe die Hauptsitzung und die Agenten machten, den letzten Aufruf (wer, vor wie langer Zeit, wie lange) und die durchschnittliche Länge der Aufrufe |
| `◆2` | neben einem Agenten: er fragte den Advisor zweimal |
| `ctx` | Anteil am Kontextfenster als Wetter, die Skala von token-weather: ☀ <25% gelb, ☁ <50% cyan, ☂ <75% blau, ☇ <90% magenta, ↯ 90%+ rot |
| `643.6k / 1M` | die Kontextzeile: genutzte Tokens über dem Fenster, wie das Band von token-weather sie schreibt |
| `▾47%` | der Anteil des Kontexts; drücke es, um die Unterhaltung zu komprimieren (führt `/compact` aus, sobald du bestätigst); es pulsiert, wo sich Komprimieren lohnt (der Hinweis der Komprimierung) |
| `‖ eingereiht` / `komprimiert` | eine von dir verlangte Komprimierung, die auf das Ende der Runde wartet, dann läuft; ein Skill der Wissensbasis zeigt `‖ eingereiht`, dann einen Spinner, auf dieselbe Weise |
| `▲ +23.7k` / `▼` | wie der Kontext in der letzten Hauptrunde wuchs oder schrumpfte (eine Komprimierung lässt ihn schrumpfen) |
| `~` | der Kontextanteil ist eine lokale Schätzung: direkt nach einem Start, einem `/resume`, einem `/clear` oder einer Komprimierung, bis die erste Antwort ihn misst |
| `≈$` | clientseitige Kostenschätzung, nicht die Rechnung |
| `Sitzung` / `alle` | die Nutzung des Tarifs, eine Zeile je Fenster (die 5 Stunden der Sitzung; die der Woche, die die Nutzung jedes Modells zählt): ein Balken und der genutzte Anteil (grün, gelb ab 60%, rot ab 90%; beides sind Optionen), dann wann er zurückgesetzt wird, die Ortszeit (ein anderer Tag mit seinem Namen: `Freitag 18:12`) und wie lange noch (`Reset 16:24 · in 2h12min`). Schmale Panels nennen sie `5h` und `7d`. Die Zeilen erscheinen, sobald eine Antwort die Limits gemeldet hat, und nur bei einem Abonnement; ab dem Start einer Sitzung werden die zuletzt bekannten gezeigt, mit `~` markiert (schon zurückgesetzte Fenster ausgelassen), bis eine Antwort sie bestätigt. Ein /resume oder /clear behält sie: sie gehören dem Konto, nicht der Sitzung |
| `▾en` | die Sprache des Panels; drücke es, um eine von 24 zu wählen |
| `▾Opus 5.5` / `▾xhigh` | das Modell und der Effort der Sitzung; drücke, um sie zu ändern (führt `/model` / `/effort` aus) |
| `→ Sonnet` | ein Modell oder ein Effort, den das Panel angefordert hat, bis er wirkt |
| `◆ ▾Fable 5.2` | der Advisor; drücke, um ihn zu ändern oder auszuschalten (führt `/advisor` aus) |
| `Agenten ▾auto` | was neue Subagenten bekommen, diese Sitzung: ihr Modell und Effort |
| `▾Haiku 5.5` | in der Zeile eines laufenden Agenten: sein Modell ab seiner nächsten Anfrage umstellen |
| `▾→Sonnet` | eine Umstellung für einen laufenden Agenten, bis eine Anfrage mit ihr gegangen ist |
| `✎` | neben dem Modell eines Agenten: ihm eine Nachricht senden (ein fertiger wird fortgesetzt) |
| `▣` | ein Workflow-Lauf, seine Agenten darunter, in der Linienfarbe des Baums (rot, wenn er fehlschlug); drücke, um alle seine Agenten zu zeigen |
| `× 6  4✓ 1⠹ 1✗` | die Agenten eines Workflow-Laufs: wie viele er startete, dann wie viele fertig (grün), arbeitend (die Farbe des Modells), fehlgeschlagen (rot) sind; wartend `‖` und gestoppt `■` in Gelb |
| `▲  ▼  9–16 / 34  ×` | der ganze Baum seitenweise, nach dem Druck auf `+ n weitere`: umblättern, welche Zeilen von wie vielen zu sehen sind, zurück |
| `▲  ▼  9–16 / 34` | eine Hilfe oder Seite, die höher ist als das Panel; `j` und `k` blättern ebenfalls um |
| `►` | auf einer Seite: führt jetzt etwas aus (einen Skill, einen Ton, eine Testbenachrichtigung, eine Komprimierung) |
| `●` / `○` | auf einer Seite: der genutzte Wert / ein anderer, den ein Druck wählt |
| `▲` neben `t` | eine der Optimierungsseiten braucht einen Blick: die Wissensbasis (ein überschrittenes Größenlimit, ein Urteil, das Arbeit verlangt, eine Komprimierung, aus der zu lernen ist), die Token-Diät (neue Vorschläge) oder der Kontext (der Hinweis der Komprimierung) |
| `↻3` neben einem Agenten | derselbe Fehler kam in seinen letzten Aufrufen 3-mal wieder (das Schleifenzeichen der Token-Diät; es beobachtet nur) |
| `· high` | Effort, neben dem Modell der Sitzung und jedes Agenten: low, med, high, xhigh, max (schmales Panel: lo, md, hi, xh, mx) |

## Optionen

Sie werden auf der Optionsseite des Panels (`o`) oder über `/config` gesetzt; beide speichern sie auf dieselbe Weise. Sie sind **global**: Claude Code hält sie in deinen Benutzereinstellungen (`~/.claude/settings.json`, unter `pluginConfigs`), für jede Sitzung und jedes Projekt. Eine mit `--plugin-dir` gestartete Kopie hat ihre eigenen (`forge-agent-tree@inline`), getrennt von einer installierten.

| Option | Standard | |
|---|---|---|
| Beim Start öffnen | an | Das Panel öffnen, wenn eine interaktive Sitzung startet |
| Forge HUD | an | Der Sci-Fi-Look; aus: der klassische Look. Bei einem hellen oder ANSI-Thema behält es die benannten Farben von Claude Code und zeichnet keine Platte |
| Bewegung | an | Der Spinner, während Claude arbeitet; ein Licht, das an Balken ab drei Zellen entlangläuft, und ein Puls über jede Linie des Baums, auch im Leerlauf. Die Einstellung zur reduzierten Bewegung von Claude Code schaltet sie ebenfalls aus |
| Breite | 56 | Spalten, die das angedockte Panel anfordert; eine von Hand gezogene Breite gewinnt |
| Log-Zeilen | 5 | Wie viele Log-Zeilen das Panel zeigt (0 bis 20; die schmale Ansicht höchstens eine); 0 blendet das Log aus |
| Limits: gelb ab | 60 | Der Anteil (%), ab dem der Balken der Sitzung oder aller Modelle gelb wird und die Lampe des HUD ACHTUNG zeigt |
| Limits: rot ab | 90 | Der Anteil (%), ab dem er rot wird und die Lampe KRITISCH zeigt; über dem gelben |
| Ton | an | Jeder Ton des Panels auf einmal; jedes Ereignis hat auf der Tonseite seinen eigenen Schalter: Agent fertig, Agent-Fehler, Agent wartet, Runde fertig, roter Alarm, Komprimierung und Hochfahren sind an, Advisor-Aufruf und Agent gestartet sind aus. macOS spielt sie selbst, Windows über PowerShell, Linux über `paplay` oder `aplay` |
| Benachrichtigungen | an | Jede Benachrichtigung auf einmal, über den Benachrichtigungskanal von Claude Code (`/config`); jedes Ereignis hat auf der Benachrichtigungsseite seinen eigenen Schalter, alle an: Agent wartet, Fehlschlag, Workflow fertig, Runde fertig, roter Alarm; und der Abstand dort, standardmäßig 10 Sekunden, ist, wie oft eine Art höchstens kommt. Der Text nennt den Agenten, den Workflow-Lauf oder den Anfang deines Prompts. Unter Windows, wo Claude Code im Terminal keinen Kanal hat, zeigt der Mod sie über PowerShell als Windows-Benachrichtigung (siehe [Benachrichtigungen unter Windows](#benachrichtigungen-unter-windows)) |
| Zeile über dem Prompt | an | Solange das Panel geschlossen ist, liest sich eine Zeile über dem Prompt wie die von token-weather, mit dem eigenen Kontextbalken des Panels, wo token-weather sein Diagramm zeichnet, und danach den arbeitenden Agenten: `☁ Bewölkt  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k letzte Runde  ⠹ 2 laufen · 1 warten`. Wo auch die eigene Zeile von token-weather da ist, behält diese nur die arbeitenden Agenten |
| Automatisch aktualisieren | an | Einmal am Tag prüft eine aus dem Marketplace installierte Kopie GitHub auf eine neuere Version und installiert sie (siehe [Updates](#updates)) |
| Wissensbasis: Prüfen mit | script | Wie die Prüfung der Wissensbasis zählt, wenn ihre Seite sie startet: `script` (Node; exakt, weniger Tokens) oder `model` (ohne Node; mehr Tokens, weniger exakt). `off` zeigt keine Live-Zahlen auf der Seite, nur die des letzten Berichts, und keine Automatik (siehe [Wissensbasis](#wissensbasis)) |
| Wissensbasis: Automatik | an | Zählt die Zahlen der Seite der Wissensbasis neu bei einem Start, nach einer Runde, die eine Datei der Wissensbasis bearbeitet hat, und per Timer; ein Problem setzt ein gelbes `▲` neben `t`. Sie liest nur Dateien und kostet keine Tokens |
| Wissensbasis: Timer | 10 | Bei eingeschalteter Automatik zählt sie zusätzlich alle so viele Minuten (0, 5, 10 oder 30), damit auch eine Änderung in einem anderen Editor erscheint |
| Wissensbasis: Auto-Prüfung | aus | Bei eingeschalteter Automatik startet der Mod bei einem neuen Problem die schnelle Prüfung selbst, einmal je Zustand der Wissensbasis, wenn Claude untätig ist. Es kostet Tokens |
| Wissensbasis: Auto-Lernen | aus | Nachdem die Unterhaltung komprimiert wurde, startet der Mod das Lernen am Ende der Runde selbst, einmal je Komprimierung. Es kostet Tokens |
| Token-Diät | an | Misst, was jede Anfrage mitträgt, das dieses Projekt nie nutzt, aus den lokalen Transcripts des Projekts; keine Tokens (siehe [Token-Diät](#token-diät)) |
| Token-Diät: Schleifenzeichen | an | `↻n` neben einem Agenten, wenn derselbe Fehler in seinen letzten 40 Aufrufen n-mal wiederkam; es beobachtet nur |
| Token-Diät: Tools weglassen | an | Schlägt die Tools und MCP-Server vor, die das Projekt nie nutzte; `► weglassen` nimmt eines aus den Sitzungen dieses Projekts, `↺ zurückholen` bringt es zurück. Aus: nichts vorgeschlagen oder weggelassen |
| Komprimierung: Schwelle | 50 | Am Ende einer Runde, ab diesem Anteil (%) des Kontextfensters, sagt das Panel, dass sich Komprimieren lohnt: das `▾` der Kopfzeile pulsiert, ein Ton und ein Toast einmal. 20 bis 90 in Schritten von 5, oder aus; nie, bevor der Kontext seit der letzten Basis um 200k Tokens gewachsen ist (siehe [Komprimierung ab einer Schwelle](#komprimierung-ab-einer-schwelle)) |
| Komprimierung: Selbst | an | An der Schwelle führt der Mod am Ende der Runde `/compact` selbst aus, statt des Hinweises; nie, solange ein Subagent oder ein Workflow-Lauf arbeitet. Es kostet einen Zusammenfassungsaufruf, und Details gehen verloren |
| Komprimierung: Toast | an | Der Toast des Hinweises, einmal je Zyklus; keiner, während der Mod selbst komprimiert. Sein Ton ist auf der Tonseite (`Komprimierung`) |

### Global oder nur diese Sitzung

Was das Panel setzt und wie lange es gilt:

| Gehalten | Was | Wo |
|---|---|---|
| **Global**, jede Sitzung | die Optionen oben | die Benutzereinstellungen von Claude Code (`pluginConfigs`) |
| | die Sprache des Panels (`▾en`) | der eigene Speicher des Mods |
| | das Modell (`▾Opus 5.5`), der Effort (`▾xhigh`) und der Advisor (`◆ ▾Fable`) der Sitzung | die Einstellungen von Claude Code: das Panel führt `/model`, `/effort` und `/advisor` aus, die sie als Standard für neue Sitzungen speichern |
| | ob beendete Agenten (`f`) und das Log (`l`) gezeigt werden | der eigene Speicher des Mods |
| | wann die letzte Update-Prüfung lief (einmal am Tag, siehe [Updates](#updates)) | der eigene Speicher des Mods |
| **Dieses Projekt** | der Lernmodus und die Größenlimits der Wissensbasis | die Richtlinie des Projekts, `AI/README.md`, die die Seite der Wissensbasis ändert (mit einer Sicherung unter `AI/.kb/`); alle, die am Projekt arbeiten, teilen sie, sobald sie committet ist |
| | welchen Zustand der Wissensbasis der Mod von selbst geprüft hat (Wissensbasis: Auto-Prüfung) | der eigene Speicher des Mods, nach Projektordner |
| | die Messung der Token-Diät, die Tools, die du weggelassen oder behalten hast | der eigene Speicher des Mods, nach Projektordner |
| **Nur diese Sitzung** | das Modell und der Effort, die neue Subagenten bekommen (`Agenten  Modell: ▾auto   Effort: ▾auto`) | der eigene Speicher des Mods, nach Sitzung: ein `/resume` bringt sie zurück, eine neue Sitzung startet auf `auto` |
| | ein laufender Subagent, auf ein anderes Modell umgestellt | dieser Agent, solange er läuft |
| | der Effort, der mit einer Nachricht an einen Subagenten gesendet wird | die nächsten Anfragen dieses Agenten |
| | die Einstellungen der Komprimierung, wo auf der Seite des Kontexts `Diese Sitzung` gilt (der Standard) | die Aufzeichnung der Sitzung: ein `/resume` bringt sie zurück; eine neue Sitzung startet mit einer Kopie der globalen |
| | die geöffneten oder eingeklappten Workflow-Läufe, die gezeigte Ansicht (Baum, eine Hilfe, eine Seite) | bis die Sitzung endet |

## Updates

Claude Code aktualisiert Plugins aus einem Marketplace nur dort, wo dieser Marketplace Auto-Update an hat, und bei anderen als den offiziellen ist es aus. Deshalb prüft der Mod selbst:

- **Wann:** einmal am Tag, wenn eine interaktive Sitzung startet; er hält den Start nie auf.
- **Wie:**
  1. `claude plugin list --json` sagt ihm die installierte Version und ob sie aus einem Marketplace kam. Eine aus einem Ordner gestartete Kopie (`--plugin-dir`) wird nie aktualisiert.
  2. Eine Anfrage liest die Version in der `plugin.json` des Repositorys auf GitHub.
  3. Nur wenn diese höher ist, führt er `claude plugin update forge-agent-tree@<marketplace>` aus.
- **Danach:** ein Hinweis sagt, dass die neue Version installiert ist; `/reload-plugins` oder ein Neustart lädt sie. Schlägt das Update fehl, nennt der Hinweis den Befehl, den man von Hand ausführt, und diese Version wird nicht erneut versucht.
- **Aus:** die Option Automatisch aktualisieren (die Optionsseite oder `/config`) oder eine der folgenden Variablen gesetzt: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Datenschutz:** was die Prüfung sendet und an wen, steht in [PRIVACY.md](../PRIVACY.md).

Das eigene Auto-Update von Claude Code lässt sich auch für diesen Marketplace einschalten: `/plugin` → Marketplaces → `forge-agent-tree` → Auto-Update aktivieren.

## Wissensbasis

Claude Code lädt die Anweisungsdatei eines Projekts (`CLAUDE.md` und was sie importiert) in jede Sitzung und jeden Agenten, den es startet. Der Mod bringt vier Skills mit, die diese Datei klein und aktuell halten:

- **`forge-kb-init`** richtet einen kleinen Kern (`AGENTS.md`) ein, mit einer Karte von Themendateien, die eine Aufgabe nur liest, wenn sie sie braucht, einer Richtlinie und einer Lernregel. Es stellt einige Fragen, schlägt die Dateien vor und schreibt sie erst, nachdem du genehmigt hast. Es überschreibt nie.
- **`forge-kb-check`** prüft die Größe, Wiederholungen, veralteten Text, Widersprüche und tote Verweise und sagt, ob man es so lassen, aufräumen oder aufteilen soll. Es liest nur.
- **`forge-kb-learn`** behält, was eine Sitzung lehrte, nach einer strengen Messlatte und mit Belegen. Es schreibt von selbst und protokolliert es, oder schlägt erst vor, wie es die Richtlinie des Projekts sagt.
- **`forge-kb-optimize`** teilt den Kern auf, wo es sich lohnt: es schätzt zuerst, aus den eigenen jüngsten Aufgaben des Projekts, was den Kern verlässt gegen das, was die Aufgaben zurücklesen würden, und verschiebt den Text wortwörtlich nur dort, wo die Bilanz sich lohnt. Es teilt auch die Themendateien auf, die über ihrem Größenlimit liegen, eine Ebene tief und nach Abschnitten, räumt auf, was die Prüfung fand, und geht auf Wunsch jede Zeile durch. Es schreibt erst nach deiner Genehmigung, mit einer Sicherung.

Drücke `t`, dann `Wissensbasis`. Die Seite zeigt, was jede Sitzung lädt, das Urteil der letzten Prüfung und was sich seitdem geändert hat, mit einer Schaltfläche für jeden Skill, und den Lernmodus und die Größenlimits der Richtlinie. Solange die Wissensbasis nicht eingerichtet ist, nummeriert ein Block `Erste Schritte` an ihrer Stelle die Schritte und markiert den, der dran ist. Ein Lauf ist eine gewöhnliche Runde deiner Sitzung und kostet Tokens. Nichts läuft von selbst, wenn du nicht eine von zwei Optionen einschaltest.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: die Wissensbasis, 1 Minute 19 Sekunden"></a></p>

**Die Wissensbasis** (1:19). Init fragt und schlägt vor, eine Prüfung fällt ihr Urteil, die Arbeit erweitert sie, und der Optimierer plant eine Aufteilung.

Alles dazu, von der ersten Einrichtung bis zu den Urteilen, steht in [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.de.md).

## Token-Diät

Jede Anfrage trägt die Tools der Sitzung, die Liste der Tools, die sie bei Bedarf laden kann, die Anweisungen der MCP-Server und die Liste der Skills mit, egal ob die Arbeit sie nutzt oder nicht. Die Token-Diät misst, aus den eigenen Sitzungen des Projekts auf deinem Rechner, was jede Anfrage mitträgt, das das Projekt nie nutzt, in Tokens pro Anfrage und als Kosten pro Woche.

- **Tools und MCP-Server**, die in mindestens 10 Sitzungen über zwei Wochen keine Sitzung genutzt hat, werden vorgeschlagen: `► weglassen` nimmt eines aus den Sitzungen dieses Projekts, `✕ behalten` beendet den Vorschlag, `↺ zurückholen` bringt eines zurück. Eine laufende Unterhaltung behält ihre Tools bis zu ihrer nächsten Komprimierung, damit ihr Cache hält.
- **Das Schleifenzeichen:** `↻3` neben einem Agenten, wenn derselbe Fehler in seinen letzten Aufrufen dreimal wiederkam. Es beobachtet nur.
- **Kein Modellaufruf, keine Tokens, keine geschriebene Datei.** Die Arbeitsfläche, deine eigenen Tools und das Web werden nie vorgeschlagen.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: die Token-Diät, 1 Minute 34 Sekunden"></a></p>

**Die Token-Diät** (1:34). Was jede Anfrage mitträgt, das Projekt aber nie nutzt: mit einem Druck weggelassen und ebenso leicht zurückgegeben.

Drücke `t`, dann `Token-Diät`. Alles dazu steht in [TOKEN_DIET.md](TOKEN_DIET.de.md).

## Komprimierung ab einer Schwelle

Jede Anfrage liest die ganze Unterhaltung aus dem Prompt-Cache. Bei einem 1M-Fenster kann eine Unterhaltung auf Hunderttausende Tokens wachsen, bevor Claude Code sie selbst komprimiert (nahe am Limit des Fensters oder nach etwa einer Stunde Leerlauf), und jede Anfrage bezahlt für alles davon. Eine Komprimierung hinterlässt stattdessen eine Zusammenfassung, sodass die Anfragen danach weniger mittragen.

- **Standardmäßig selbst:** am Ende einer Runde, wo der Kontext die Schwelle erreicht hat (standardmäßig 50%), führt der Mod `/compact` selbst aus, ohne Ton oder Toast; das Log vermerkt es.
- **Ein Hinweis, mit einem Schalter:** mit ausgeschaltetem `Selbst` pulsiert stattdessen das `▾` der Kopfzeile, die Seite des Kontexts sagt, was Komprimieren jetzt pro Anfrage spart, und ein Ton und ein Toast kommen einmal. Du entscheidest: die Zeile `Kontext` der Seite komprimiert nach einer Bestätigung.
- **Nur, wo es sich lohnt:** nie, bevor der Kontext seit der letzten Basis um 200k Tokens gewachsen ist (was eine Anfrage direkt nach der letzten Komprimierung mittrug), nie über 90% (die eigene von Claude Code kommt zuerst), nicht, solange ein Subagent oder ein Workflow-Lauf arbeitet, und nicht innerhalb von 10 Minuten nach der letzten Komprimierung. Bei einem 200k-Fenster trifft das fast nie zu, und dort genügt die eigene Komprimierung von Claude Code.
- **Global oder diese Sitzung:** die Einstellungen sind die eigenen dieser Sitzung (der Standard) oder die globalen Optionen (`/config`). Eine Sitzung startet mit beiden gleich und behält sie über ein `/resume`. Eine Änderung auf der Seite bleibt in dieser Sitzung; um sie für neue Sitzungen zu ändern, wähle zuerst `Global` oder setze sie in `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: die Seite des Kontexts, 1 Minute 4 Sekunden"></a></p>

**Die Seite des Kontexts** (1:04). Wo die Unterhaltung steht, eine Komprimierung an der Schwelle am Ende einer Runde oder nur ein Hinweis.

Eine Komprimierung kostet einen Zusammenfassungsaufruf, und Details gehen verloren: Claude liest womöglich Dateien erneut. Drücke `t`, dann `Kontext`. Alles dazu steht in [CONTEXT.md](CONTEXT.de.md); wie wir sie an echten Transcripts bewertet haben, in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.de.md#komprimierung-ab-einer-schwelle).

## Token-Optimierung

Wir arbeiten an Wegen, weniger Tokens auszugeben, ohne schlechtere Antworten zu bekommen.

- **Die Optimierung der Wissensbasis** hält klein, was jede Sitzung lädt: einen Kern und Themendateien, die nur gelesen werden, wenn eine Aufgabe sie braucht. Die Einrichtung, die Prüfung, das Lernen und der Optimierer kommen mit dem Mod (siehe [Wissensbasis](#wissensbasis)); die Methode funktioniert auch von Hand.
- **Die Token-Diät** misst, was jede Anfrage mitträgt, das ein Projekt nie nutzt, und lässt die ungenutzten Tools auf einen Druck weg (siehe [Token-Diät](#token-diät)).
- **Die Komprimierung ab einer Schwelle** komprimiert die Unterhaltung, sobald sich das Komprimieren lohnt (standardmäßig an), oder sagt, mit ausgeschaltetem Schalter, wann es sich lohnt (siehe [Komprimierung ab einer Schwelle](#komprimierung-ab-einer-schwelle)).
- **Delegationshinweise** sind noch im Forschungsstadium. Wenn sich eine Aufgabe aufteilen lässt, würde das Modell Teile davon an Subagenten übergeben, jeden auf einem Modell und einer Effort-Stufe, die zum Teil passen.

Wir dokumentieren es offen: die Methode, die Messungen, die Kosten und die Fehler stehen in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.de.md).

## Entwickeln

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Dateien:
- `hooks/register.tsx`: die Hooks.
- `hooks/model.ts`: Zustandsänderungen als reine Funktionen.
- `hooks/layout.ts`: das Panel als Zeilen, passend zu seinen Spalten und Zeilen.
- `hooks/format.ts`: Namen, Zahlen und Breiten; Zeiten in der Sprache des Panels.
- `hooks/words.ts` und `hooks/langs-*.ts`: die Worte des Panels in jeder seiner 24 Sprachen.
- `hooks/update.ts`: die tägliche Update-Prüfung, als reine Entscheidungen.
- `hooks/kb/`: die Entscheidungen der Wissensbasis als reine Funktionen, geteilt von den Skripten der Skills und dem Panel.
- `scripts/`: der Node-Einstieg der Skills (Node 22.18 oder neuer); er liest und schreibt nur Dateien.
- `skills/forge-kb-*/`: die Skills der Wissensbasis.
- `types/index.d.ts`: der `$.state`-Vertrag.

## Schlüsselwörter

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

## Das Projekt unterstützen

**Agent Tree // Forge** wird unabhängig entwickelt und gepflegt und kostenlos bereitgestellt.

Wenn dir dieses Plugin Entwicklungszeit spart, deinem Geschäft hilft oder dir die tägliche Arbeit erleichtert, gib dem Repository gern einen ⭐ auf GitHub.

- ⭐ [Das Repository mit einem Stern versehen](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Teile dein Feedback und deine Erfahrungen
- 🐛 [Fehler melden und Verbesserungen vorschlagen](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Empfiehl das Plugin anderen Entwicklern
- ☕ Erwäge, seine weitere Entwicklung zu unterstützen

Schon ein einfacher GitHub-Stern ist eine bedeutsame Art, danke zu sagen.

**Open Source ist frei nutzbar, aber nicht kostenlos zu erstellen und zu pflegen.**

---

## Lizenz

Apache-2.0
