# Agent Tree // Forge

**Vedi tutto. Controlla ogni agente. Spendi meno token.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#installazione)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#installazione)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#installazione)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#guardalo-in-azione)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#uso)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#come-si-comporta)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#guardalo-in-azione)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#uso)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#base-di-conoscenza)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#dieta-dei-token)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*La tua control room per Claude Code.*

Osservabilità in tempo reale · Gestione interattiva degli agenti · Integrazione nativa nel terminale

**Agent Tree // Forge** è un mod (un plugin) per [Claude Code](https://claude.com/claude-code) che aggiunge al suo terminale un pannello laterale dal vivo. Il pannello mostra tutto ciò che la sessione corrente esegue come un unico albero: la conversazione principale, ogni subagente ed esecuzione di workflow, e le chiamate dell'advisor. Ognuno porta con sé il proprio modello, effort, stato, strumento corrente e uso del contesto, sotto un'intestazione con il contesto della sessione, i limiti d'uso e il costo.

**A cosa serve**

**Vedi dove vanno i tuoi token. Poi spendine meno.**

In una lunga sessione di Claude Code ogni richiesta paga di nuovo tutto ciò che porta con sé: le istruzioni del progetto, l'elenco degli strumenti e l'intera conversazione. Agent Tree // Forge mostra dove vanno i soldi, e taglia ciò che non serve.

| Funzione | Cosa ci ha fatto risparmiare | Il suo prezzo |
|---|---|---|
| [Base di conoscenza](#base-di-conoscenza): un nucleo piccolo; il resto lo legge solo l'attività che ne ha bisogno | **il 20% del costo** in una settimana di lavoro reale ($123 su $604) | le esecuzioni delle skill, quando le avvii |
| [Compattazione a una soglia](#compattazione-a-una-soglia): su una finestra da 1M compatta da sé al 50% | **il 15–18% del costo delle conversazioni principali** in un replay di trascrizioni reali (un limite superiore) | una chiamata di riassunto (per noi circa $0.41, da 452k token a 17k) |
| [Dieta dei token](#dieta-dei-token): con una pressione, esclude ciò che il progetto non usa mai | **circa 4.8k token in meno in ogni richiesta**, per noi circa $9 a settimana | niente: non chiama nessun modello |

Le tre tagliano parti diverse di una richiesta (le istruzioni, la conversazione, l'elenco degli strumenti), quindi lavorano fianco a fianco, ma le loro quote si riferiscono a totali diversi e non si sommano. Le cifre vengono dal nostro lavoro, e le tue possono essere diverse: per questo l'ottimizzatore della base di conoscenza calcola prima, dal lavoro del tuo stesso progetto, se una divisione conviene. Ogni misurazione è pubblica, con il suo metodo, il suo costo e i suoi errori: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.it.md).

**Vedi e guida**
- **Cosa fa Claude, dal vivo:** ogni agente, subagente ed esecuzione di workflow in un unico albero, con il suo modello, effort, stato e lo strumento che sta eseguendo ora.
- **L'uso a colpo d'occhio:** la finestra di contesto, i limiti d'uso di 5 ore e di 7 giorni con i loro orari di reset, il costo stimato e le chiamate dell'advisor.
- **Guidare dal pannello:** cambiare il modello, l'effort o l'advisor della sessione, scegliere cosa ricevono i nuovi subagenti, spostare un agente in corso su un altro modello, inviare un messaggio a un agente, o compattare con una pressione.
- **Un agente bloccato:** `↻3` accanto a un agente quando lo stesso errore è tornato tre volte, così lo vedi prima che bruci altri token.
- **Istruzioni del progetto sempre aggiornate:** skill che configurano, verificano e fanno crescere, a partire dal lavoro stesso, la base di conoscenza che Claude Code carica in ogni sessione.

**Dove e con cosa**
- Claude Code 2.1.328 o successivo, nella sua interfaccia da terminale, su Windows, macOS o Linux. Gira sull'API dei mod di Claude Code, che è in accesso anticipato e può cambiare tra una versione e l'altra.
- Il pannello si aggancia accanto alla chat in modalità a schermo intero quando il terminale è abbastanza largo (circa 110 colonne); altrimenti lo apre `/tree` (vedi [Il pannello non compare?](#il-pannello-non-compare-digita-tree)).
- La sua interfaccia parla 24 lingue. Si presenta con un aspetto sci-fi, il Forge HUD, o con uno classico, con suoni e notifiche facoltativi.

Osserva, e non cambia nulla a meno che tu non scelga qualcosa nel pannello (anche uno strumento che la Dieta dei token esclude, solo a una tua pressione). Non fa chiamate al modello per conto proprio: le skill della base di conoscenza e `/compact` girano nella tua sessione quando le premi, quando il mod compatta alla soglia (attivo per impostazione predefinita; un interruttore lo disattiva) o, con una delle due opzioni disattivate per impostazione predefinita, quando è il mod ad avviare una skill. La sua unica chiamata di rete è una verifica giornaliera del proprio aggiornamento, che puoi disattivare (vedi [Aggiornamenti](#aggiornamenti) e [PRIVACY.md](../PRIVACY.md)).

---

## Indice

- [Novità](#novità)
- [Guardalo in azione](#guardalo-in-azione)
- [Installazione](#installazione)
  - [Il pannello non compare? Digita `/tree`](#il-pannello-non-compare-digita-tree)
- [Come si comporta](#come-si-comporta)
- [Aspetto e suono](#aspetto-e-suono)
- [Notifiche su Windows](#notifiche-su-windows)
- [Uso](#uso)
- [Opzioni](#opzioni)
  - [Globale o solo questa sessione](#globale-o-solo-questa-sessione)
- [Aggiornamenti](#aggiornamenti)
- [Base di conoscenza](#base-di-conoscenza)
- [Dieta dei token](#dieta-dei-token)
- [Compattazione a una soglia](#compattazione-a-una-soglia)
- [Ottimizzazione dei token](#ottimizzazione-dei-token)
- [Sviluppo](#sviluppo)
- [Parole chiave](#parole-chiave)
- [Sostieni il progetto](#sostieni-il-progetto)
- [Licenza](#licenza)

---

## Novità

Cosa è cambiato in ogni versione, la più recente per prima, è in [RELEASE_NOTES.md](RELEASE_NOTES.it.md). Anche le guide alle skill della base di conoscenza, alla Dieta dei token e alla pagina del contesto sono in [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.it.md), [TOKEN_DIET.md](TOKEN_DIET.it.md), [CONTEXT.md](CONTEXT.it.md), e come misuriamo ciò che fanno risparmiare, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.it.md).

## Guardalo in azione

**Video.** Un breve video, con narrazione in inglese, mostra l'albero degli agenti al lavoro. Clicca sull'immagine per guardarlo su YouTube. La base di conoscenza, la Dieta dei token e la pagina del contesto hanno ciascuna un video nella propria sezione, più sotto.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Video: l'albero degli agenti, 1 minuto e 24 secondi"></a></p>

**L'albero** (1:24). Ogni agente in un unico albero, l'intestazione, un agente in attesa di approvazione o bloccato su un errore, il controllo dal pannello, un'esecuzione di workflow.

<p align="center"><img src="hud-working.gif" width="588" alt="Il Forge HUD mentre Claude lavora: l'intestazione con modello, contesto, limiti e advisor; l'albero degli agenti con una cometa che scorre lungo le sue linee; il log che scrive la sua riga più recente"></p>

**Mentre Claude lavora.** L'intestazione riassume la sessione: il modello e l'effort, il riempimento del contesto, i limiti d'uso e l'advisor. Sotto, ogni agente è una riga con il suo modello, il suo strumento corrente e il suo uso del contesto, e una cometa scorre lungo le linee dell'albero. Un agente che continua a incappare nello stesso errore riceve un `↻` giallo e il conteggio (qui l'explorer, `↻4 · stesso errore 4×`). Il log in fondo scrive ciò che è appena successo.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Un pannello di scelta che si apre sotto l'intestazione: il modello della sessione, quello in uso illuminato"><br><b>Pannelli di scelta.</b> Un <code>▾</code> apre un pannello sotto l'intestazione: il modello, l'effort o l'advisor della sessione, o ciò che ricevono i nuovi subagenti. Sceglierne uno esegue lo stesso comando che digiteresti (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), e l'intestazione lo mostra in sospeso finché non ha effetto.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="Il pannello dei messaggi in fondo al pannello: una riga di effort e un messaggio che viene scritto a un agente"><br><b>Un messaggio a un agente.</b> Il <code>✎</code> sulla riga di un agente apre un pannello dei messaggi in fondo al pannello. Un agente in corso legge il messaggio al suo passo successivo, e uno finito riprende con esso, all'effort scelto sopra il campo.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Un'esecuzione di workflow come una riga con i suoi agenti sotto e una barra di squadra dei loro stati"><br><b>Esecuzioni di workflow.</b> Un'esecuzione di workflow è una riga: il suo nome, i suoi agenti contati per stato, il suo tempo e una barra di squadra dei loro stati. I suoi agenti al lavoro stanno appesi sotto, e una pressione sulla riga li mostra tutti.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Un albero vuoto con un radar che scansiona accanto alle parole Ancora nessun subagente"><br><b>Un albero vuoto.</b> Finché non parte il primo subagente, un radar scansiona accanto a «Ancora nessun subagente.» L'intestazione e il log funzionano come sempre.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="La pagina della base di conoscenza: ciò che ogni sessione carica, il verdetto dell'ultima verifica, i pulsanti delle skill e le opzioni; una verifica rapida attende il turno, parte, e trasforma il verdetto in lascialo così"><br><b>La pagina della base di conoscenza.</b> <code>t</code>, poi <code>Base di conoscenza</code>: ciò che ogni sessione carica, il verdetto dell'ultima verifica e cosa è cambiato, con un pulsante per ogni skill. Qui <code>► rapida</code> attende la fine del turno di Claude, parte, e il suo verdetto passa da «riordinalo a mano» a «lascialo così».</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="La Dieta dei token: quattro nuove proposte nella pagina delle ottimizzazioni, poi la sua pagina; un server e uno strumento vengono esclusi, e lo strumento viene ripristinato"><br><b>La Dieta dei token.</b> <code>t</code>, poi <code>Dieta dei token</code>: ciò che ogni richiesta porta e il progetto non usa mai. Qui la pagina delle ottimizzazioni mostra <code>▲ 4 nuove</code>; nella pagina un server MCP e uno strumento integrato vengono esclusi con <code>► escludi</code>, e lo strumento viene ripristinato con <code>↺ ripristina</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="La sequenza di avvio: il titolo si scrive, i sistemi segnalano OK, poi il pannello si disegna"><br><b>L'avvio.</b> La prima volta che il pannello si apre, il Forge HUD si avvia: il titolo si scrive, i sistemi riferiscono, poi il pannello si disegna. L'opzione Movimento, o l'impostazione di movimento ridotto di Claude Code, ferma questo e ogni altro effetto.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Installazione

Da un terminale:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

All'interno di una sessione:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### Il pannello non compare? Digita `/tree`

Il pannello si apre da solo solo quando parte una sessione, nella modalità a schermo intero di Claude Code, in un terminale largo circa 110 colonne o più. Altrove all'inizio non compare nulla, ed è previsto:

- **Digita `/tree` nel prompt.** Apre il pannello: accanto alla chat in un terminale a schermo intero largo, altrimenti in linea sopra il prompt. `/tree close` lo chiude, e `/tree` lo riporta.
- **Appena installato dentro una sessione in corso?** Esegui prima `/reload-plugins` o riavvia Claude Code, così il mod si carica.
- **Nessun comando `/tree`?** Se un altro plugin usa già il nome, il comando del mod è `/forge-tree`.
- **Apri all'avvio** (un'opzione, attiva per impostazione predefinita; `o` nel pannello, o `/config`) decide se si apre da solo.

## Come si comporta

Il mod osserva. Cambia qualcosa solo quando lo scegli nel pannello:
- il modello, l'effort o l'advisor della sessione (esegue per te `/model`, `/effort` o `/advisor`, come se digitati);
- il modello e l'effort che ricevono i nuovi subagenti, per la sessione;
- il modello di un subagente in corso, dalla sua richiesta successiva;
- un messaggio che invii a un agente dal pannello, e l'effort con cui parte;
- le opzioni del mod, nella sua pagina delle opzioni (come le imposta `/config`);
- una compattazione della conversazione, dopo la tua conferma nel suo pannello (esegue `/compact`, come se digitato; un turno in corso la trattiene fino alla sua fine);
- una compattazione alla soglia che imposti, con il suo interruttore `Da solo` attivo (attivo per impostazione predefinita; se lo disattivi, arriva invece un suggerimento; vedi [Compattazione a una soglia](#compattazione-a-una-soglia));
- una skill della base di conoscenza, dal `►` della sua pagina (esegue la skill, come se digitata);
- le due impostazioni della policy della base di conoscenza di un progetto (`AI/README.md`): la modalità di apprendimento e i limiti di dimensione, ciascuna con un backup prima.

Solo tre opzioni lasciano che il mod avvii qualcosa da sé: due una skill della base di conoscenza, entrambe disattivate per impostazione predefinita (vedi [Base di conoscenza](#base-di-conoscenza)), e la terza una compattazione, attiva per impostazione predefinita (vedi [Compattazione a una soglia](#compattazione-a-una-soglia)). Ogni altro hook passa il suo evento invariato, e così fa un guasto del mod.

## Aspetto e suono

Si presenta con un aspetto sci-fi, il **Forge HUD**: una barra del titolo con una spia di stato, guide etichettate tra i gruppi, barre LED, la sessione principale come un nucleo viola alla radice dell'albero, pannelli tra parentesi angolari, una tavolozza al neon e una piastra blu notte su un tema scuro. E si muove: una cometa scorre lungo ogni linea dell'albero, il nucleo pulsa mentre Claude lavora, le nuove righe del log si scrivono da sole, il nome di un nuovo agente si materializza, uno finito lampeggia, uno fallito sfarfalla, i pannelli si aprono, passa una linea di scansione, un radar scansiona un albero vuoto, e il pannello si avvia la prima volta che si apre. L'aspetto classico è a un'opzione di distanza, e l'opzione Movimento ferma tutto. Può anche riprodurre **suoni sci-fi** per ciò che accade: una chiamata all'advisor, un agente che parte, finisce, fallisce o attende, la fine di un turno, un allarme rosso, il contesto che raggiunge la soglia di compattazione, il pannello che si accende. Sono attivi per impostazione predefinita, tranne la chiamata all'advisor e l'avvio di un nuovo agente; ognuno ha il proprio interruttore.

Invia anche **notifiche** attraverso il canale di notifica di Claude Code, così ti raggiungono anche lontano dal terminale: quando un agente ti aspetta, un agente o un'esecuzione di workflow fallisce, un'esecuzione di workflow finisce, la risposta principale al tuo prompt è pronta (non quando l'hai fermata con Esc, né per un turno svegliato da un'attività in background), o scatta un allarme rosso. Un tipo arriva al massimo ogni 10 secondi (l'impostazione Intervallo nella pagina delle notifiche: disattivato, 5, 10, 20, 30 o 60 secondi); ciò che arriva nel frattempo viene unito alla successiva. Nell'app desktop di Claude una notifica compare solo se non sei tornato alla sessione entro 20 secondi (o l'intervallo, dove è più breve); un terminale la mostra subito, come consente il suo canale di notifica. Dove Claude Code non ha un canale nel terminale (Windows Terminal, per esempio), su Windows il mod la mostra da sé come notifica di Windows (vedi [Notifiche su Windows](#notifiche-su-windows)). Sono attive per impostazione predefinita, e ognuna ha il proprio interruttore; la pagina delle notifiche mostra com'è andata l'ultima.

## Notifiche su Windows

Claude Code invia una notifica attraverso il canale che le sue impostazioni nominano (`/config` → Notifications). Lasciato su `auto`, quel canale non trova nulla in Windows Terminal, quindi da solo lì non comparirebbe alcuna notifica. In quel caso il mod mostra le sue notifiche da sé:

- **Come notifica di Windows**, tramite Windows PowerShell, che viene con Windows 10 e 11 (nessun modulo da installare). Windows la elenca sotto **Windows PowerShell**, con il titolo `Agent Tree // Forge`.
- **Silenziosa**, perché i suoni propri del mod parlano per lei (con Suono attivo).
- **Una per tipo** nel centro notifiche: una più recente sostituisce la più vecchia, così non si accumulano.
- **Subito**: un terminale non ha un "solo quando sei assente", perciò con gli interruttori predefiniti anche la fine di ogni risposta principale ne porta una. Qualsiasi evento si può disattivare nella pagina delle notifiche (`o`, poi `Eventi di notifica`).
- **Solo dove Claude Code non ha un canale**: mai quando hai disattivato le notifiche in Claude Code, né quando hai scelto lì un canale, come il campanello del terminale.
- **È Windows a decidere se il banner compare**: in Non disturbare, o con le notifiche disattivate per Windows PowerShell, arriva solo nel centro notifiche.

La pagina delle notifiche mostra com'è andata l'ultima sotto il suo titolo (`ultima volta: ✓ inviata come notifica di Windows`, o perché non è stato mostrato nulla), e il `►` lì invia subito una prova di qualsiasi evento.

## Uso

- In modalità a schermo intero, il pannello si apre accanto alla chat quando parte una sessione, se il terminale è abbastanza largo (circa 110 colonne o più).
- Altrimenti, o dopo averlo chiuso, aprilo con `/tree`. Chiudilo con `/tree close`.
- Premi `ctrl+x tab` per dare il focus al pannello. Poi:
  - `↑` / `↓` si spostano tra i pulsanti del pannello (la riga di un agente ne ha due o tre: la riga, `✎`, e il modello di un agente in corso).
  - `Enter` o un clic apre la trascrizione di un agente nella vista principale.
  - La riga `main` torna alla conversazione.
  - `f` mostra o nasconde gli agenti finiti.
  - `l` mostra o nasconde il log. Sia `f` sia `l` vengono ricordati per le sessioni successive.
  - `o` apre la pagina delle opzioni: ogni opzione del mod, attivata o variata a passi con una pressione (`on`/`off`, `− 5 +`), e la lingua. Le scelte vanno nelle impostazioni di Claude Code, come le salva `/config`, per ogni sessione. La sua riga `Eventi sonori ▸` apre la pagina dei suoni: ogni suono con `►` per ascoltarlo subito e il suo interruttore. La sua riga `Eventi di notifica ▸` apre la pagina delle notifiche: ogni notifica con `►` per inviare subito una prova (un toast dice se è partita, e da quale canale) e il suo interruttore.
  - `t` apre la pagina delle ottimizzazioni, una riga per ogni modo di spendere meno token. `Base di conoscenza` apre la pagina della base di conoscenza (vedi [Base di conoscenza](#base-di-conoscenza)), e `Contesto` la pagina del contesto: compattare ora, e la soglia a cui il pannello dice che compattare conviene (vedi [Compattazione a una soglia](#compattazione-a-una-soglia)). Un `▲` giallo accanto a `t` dice che una di esse merita uno sguardo.
  - `h` apre la legenda; dice anche come chiudere il pannello (`/tree close`) e riaprirlo (`/tree`). In una pagina (opzioni, suoni, notifiche, ottimizzazioni, base di conoscenza, contesto), `h` apre l'aiuto proprio di quella pagina, che spiega ogni sua riga e pulsante.
  - Un aiuto o una pagina più alti del pannello si sfogliano: `j` va una pagina giù, `k` una pagina su, e la riga `▲  ▼  9–16 / 34` sopra i tasti fa lo stesso. Nulla viene lasciato fuori.
  - Nelle pagine, ciò che si può premere è ciano: `►` esegue qualcosa subito, `●` segna il valore in uso, e `○` un altro che una pressione sceglie.
- `▾Opus 5.5 · ▾xhigh` nella seconda riga: premi il modello o l'effort per sceglierne un altro in un pannello sotto l'intestazione. Il pannello esegue per te `/model` o `/effort`, così Claude Code salva la scelta anche come predefinita per le nuove sessioni, come fa quando li digiti. Finché non ha effetto, la riga la mostra in sospeso (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: premilo per scegliere l'advisor (Fable, Opus, Sonnet) o disattivarlo; il pannello esegue per te `/advisor`.
- `▾47%` nella riga del contesto: premilo per compattare la conversazione. Un pannello sotto l'intestazione dice cosa legge la compattazione e ti chiede di confermare (`► compatta ora`); il pannello poi esegue per te `/compact`. Mentre Claude lavora attende la fine del turno (`‖ in coda`), poi la riga dice `compattazione`. Dove il contesto ha raggiunto la soglia di compattazione, il `▾` pulsa (vedi [Compattazione a una soglia](#compattazione-a-una-soglia)).
- `agenti  modello: ▾auto   effort: ▾auto`: ciò che ricevono i nuovi subagenti, solo questa sessione. Un modello scelto qui vale anche dove Claude ne chiede un altro (non per i fork, le esecuzioni riprese o gli agenti di workflow). Un effort scelto qui accompagna ogni richiesta dei subagenti che partono dopo; gli agenti già al lavoro tengono il loro. Un `/resume` riporta la scelta della sessione.
- `▾Haiku 5.5 · low` sulla riga di un subagente in corso: premi il modello per portare quell'agente su un altro dalla sua richiesta successiva (`auto` gli restituisce il suo). Un nuovo modello rilegge il contesto dell'agente al proprio prezzo. Il resto della riga apre ancora la trascrizione dell'agente. L'effort di un agente in corso non si può cambiare: Claude Code tiene il livello con cui la sua esecuzione è partita.
- `✎` sulla riga di un agente: scrivi a quell'agente un messaggio. Si apre un pannello incorniciato in fondo al pannello, con l'effort con cui inviarlo (`auto` tiene quello dell'agente), e sotto un campo di tre righe che scorre (`↑` / `↓` si muovono in esso); `Enter` invia, `Shift+Enter` va a capo, `×` chiude. Un agente in corso lo legge alla sua richiesta successiva; uno finito riprende con esso. Il log annota ogni messaggio inviato; uno non consegnato tiene aperto il pannello e dice perché. Ciò che hai digitato viene conservato mentre il pannello è chiuso.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` è un'esecuzione di workflow: una riga per l'intera esecuzione, con il suo nome, quando è partita (dove c'è spazio), quanti agenti ha avviato e a che punto sono, e il suo tempo. Sotto ci sono gli agenti al lavoro, in attesa o falliti; quelli finiti sono solo contati. Premi la riga per mostrare tutti i suoi agenti, e di nuovo per ripiegarli (`f` mostra quelli di ogni esecuzione). La descrizione dello script del workflow sta nella riga sotto. Il log annota quando un'esecuzione parte e come finisce, non ciascuno dei suoi agenti. Gli agenti di un'esecuzione non accettano messaggi né cambi di modello: in un test, un messaggio inviato a uno non è arrivato al workflow ma ha avviato dopo una seconda esecuzione di quell'agente.
- `+ altri n` in fondo all'albero, dove il pannello non può contenere ogni agente: premilo per sfogliare l'intero albero, una riga per agente, con l'intestazione e i tasti che restano al loro posto. `▲` e `▼` voltano pagina (ogni pagina mantiene l'ultima riga di quella prima), `×` torna indietro. Quando tutto torna a starci (un pannello più alto, agenti che finiscono), il pannello torna indietro da solo.
- `▾en` alla fine della riga superiore è la lingua del pannello. Premilo (un clic, o `ctrl+x tab`, le frecce e `Enter`) e scegli una delle 24 nel pannello che si apre sotto l'intestazione: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. La scelta viene conservata per ogni sessione. Finché non scegli, il pannello segue l'impostazione `language` di Claude Code, poi la lingua di visualizzazione del sistema, altrimenti l'inglese.

| Segno | Significato |
|---|---|
| `⠹` | in corso (lo spinner è disegnato nel colore del modello) |
| `✓` | fatto (verde) |
| `✗` | fallito |
| `■` | fermato (giallo) |
| `◌` | in avvio (nel colore del modello) |
| `‖` | in attesa |
| `○` | inattivo (nel colore del modello) |
| `◆` | chiamata all'advisor (uno strumento lato server; Claude decide quando chiamarlo). Subito sotto la riga del contesto, il blocco dell'advisor mostra il suo modello, quante chiamate hanno fatto la sessione principale e gli agenti, l'ultima chiamata (chi, quanto tempo fa, quanto è durata) e la durata media delle chiamate |
| `◆2` | accanto a un agente: ha chiesto due volte all'advisor |
| `ctx` | quota della finestra di contesto come meteo, la scala di token-weather: ☀ <25% giallo, ☁ <50% ciano, ☂ <75% blu, ☇ <90% magenta, ↯ 90%+ rosso |
| `643.6k / 1M` | la riga del contesto: i token in uso sulla finestra, come li scrive la banda di token-weather |
| `▾47%` | la quota del contesto; premila per compattare la conversazione (esegue `/compact` dopo la tua conferma); pulsa dove compattare conviene (il suggerimento della compattazione) |
| `‖ in coda` / `compattazione` | una compattazione che hai chiesto, in attesa della fine del turno, poi in corso; una skill della base di conoscenza mostra `‖ in coda`, poi uno spinner, allo stesso modo |
| `▲ +23.7k` / `▼` | come il contesto è cresciuto o calato nell'ultimo turno principale (una compattazione lo riduce) |
| `~` | la quota del contesto è una stima locale: subito dopo un avvio, un `/resume`, un `/clear` o una compattazione, finché la prima risposta non la misura |
| `≈$` | stima del costo lato client, non la fattura |
| `sessione` / `tutto` | l'uso del piano, una riga per finestra (le 5 ore della sessione; quella della settimana, che conta l'uso di ogni modello): una barra e la quota usata (verde, giallo da 60%, rosso da 90%; entrambi sono opzioni), poi quando si azzera, l'ora locale (un altro giorno con il suo nome: `venerdì 18:12`) e quanto manca (`reset 16:24 · tra 2h12min`). I pannelli stretti le chiamano `5h` e `7g`. Le righe compaiono quando una risposta ha riportato i limiti, e solo con un abbonamento; dall'avvio di una sessione compaiono gli ultimi noti, contrassegnati con `~` (le finestre già azzerate escluse), finché una risposta non li conferma. Un /resume o /clear li mantiene: sono dell'account, non della sessione |
| `▾en` | la lingua del pannello; premila per sceglierne una delle 24 |
| `▾Opus 5.5` / `▾xhigh` | il modello e l'effort della sessione; premi per cambiarli (esegue `/model` / `/effort`) |
| `→ Sonnet` | un modello o un effort che il pannello ha chiesto, finché non ha effetto |
| `◆ ▾Fable 5.2` | l'advisor; premi per cambiarlo o disattivarlo (esegue `/advisor`) |
| `agenti ▾auto` | ciò che ricevono i nuovi subagenti, in questa sessione: il loro modello ed effort |
| `▾Haiku 5.5` | sulla riga di un agente in corso: cambia il suo modello dalla sua richiesta successiva |
| `▾→Sonnet` | un cambio per un agente in corso, finché una richiesta non è partita con esso |
| `✎` | accanto al modello di un agente: inviagli un messaggio (uno finito riprende) |
| `▣` | un'esecuzione di workflow, con i suoi agenti sotto, nel colore della linea dell'albero (rosso quando è fallita); premi per mostrare tutti i suoi agenti |
| `× 6  4✓ 1⠹ 1✗` | gli agenti di un'esecuzione di workflow: quanti ne ha avviati, poi quanti sono finiti (verde), al lavoro (il colore del modello), falliti (rosso); in attesa `‖` e fermati `■` in giallo |
| `▲  ▼  9–16 / 34  ×` | l'intero albero una pagina alla volta, dopo aver premuto `+ altri n`: volta pagina, quali righe si vedono su quante, indietro |
| `▲  ▼  9–16 / 34` | un aiuto o una pagina più alti del pannello; anche `j` e `k` voltano pagina |
| `►` | in una pagina: esegue qualcosa subito (una skill, un suono, una notifica di prova, una compattazione) |
| `●` / `○` | in una pagina: il valore in uso / un altro, che una pressione sceglie |
| `▲` accanto a `t` | una delle pagine delle ottimizzazioni merita uno sguardo: la base di conoscenza (un limite di dimensione superato, un verdetto che chiede lavoro, una compattazione da cui imparare), la Dieta dei token (nuove proposte) o il contesto (il suggerimento della compattazione) |
| `↻3` accanto a un agente | lo stesso errore è tornato 3 volte nelle sue ultime chiamate (il segno di ciclo della Dieta dei token; osserva soltanto) |
| `· high` | effort, accanto al modello della sessione e di ogni agente: low, med, high, xhigh, max (pannello stretto: lo, md, hi, xh, mx) |

## Opzioni

Si impostano nella pagina delle opzioni del pannello (`o`) o da `/config`; entrambe le salvano allo stesso modo. Sono **globali**: Claude Code le tiene nelle tue impostazioni utente (`~/.claude/settings.json`, sotto `pluginConfigs`), per ogni sessione e ogni progetto. Una copia eseguita con `--plugin-dir` tiene le proprie (`forge-agent-tree@inline`), a parte rispetto a una installata.

| Opzione | Predefinito | |
|---|---|---|
| Apri all'avvio | attiva | Apre il pannello quando parte una sessione interattiva |
| Forge HUD | attiva | L'aspetto sci-fi; disattivata: l'aspetto classico. Su un tema chiaro o ANSI mantiene i colori con nome di Claude Code e non disegna la piastra |
| Movimento | attiva | Lo spinner mentre Claude lavora; una luce che scorre lungo le barre di tre celle o più, e un impulso lungo ogni linea dell'albero, anche da inattivo. Anche l'impostazione di movimento ridotto di Claude Code lo disattiva |
| Larghezza | 56 | Colonne che il pannello agganciato richiede; una larghezza trascinata a mano prevale |
| Righe del log | 5 | Quante righe del log mostra il pannello (da 0 a 20; la vista stretta al massimo una); 0 nasconde il log |
| Limiti: giallo da | 60 | La quota (%) da cui la barra della sessione o di tutti i modelli diventa gialla, e la spia dell'HUD mostra CAUTION |
| Limiti: rosso da | 90 | La quota (%) da cui diventa rossa, e la spia mostra CRITICAL; sopra quella gialla |
| Suono | attiva | Ogni suono del pannello insieme; ogni evento ha il proprio interruttore nella pagina dei suoni: agente finito, errore agente, agente in attesa, turno completato, allarme rosso, compattazione e accensione sono attivi, chiamata advisor e agente avviato sono disattivati. macOS li riproduce da sé, Windows tramite PowerShell, Linux tramite `paplay` o `aplay` |
| Notifiche | attiva | Ogni notifica insieme, attraverso il canale di notifica di Claude Code (`/config`); ogni evento ha il proprio interruttore nella pagina delle notifiche, tutti attivi: agente in attesa, errore, workflow completato, turno completato, allarme rosso; e l'Intervallo lì, 10 secondi per impostazione predefinita, è ogni quanto al massimo arriva un tipo. Il testo nomina l'agente, l'esecuzione di workflow o l'inizio del tuo prompt. Su Windows, dove Claude Code non ha un canale nel terminale, il mod la mostra come notifica di Windows tramite PowerShell (vedi [Notifiche su Windows](#notifiche-su-windows)) |
| Riga sopra il prompt | attiva | Mentre il pannello è chiuso, una riga sopra il prompt si legge come quella di token-weather, con la barra del contesto propria del pannello dove token-weather disegna il suo grafico, e dopo di essa gli agenti al lavoro: `☁ Nuvoloso  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k ultimo turno  ⠹ 2 in corso · 1 in attesa`. Dove c'è anche la riga propria di token-weather, questa tiene solo gli agenti al lavoro |
| Aggiornamento automatico | attiva | Una volta al giorno, una copia installata dal marketplace controlla su GitHub una versione più recente e la installa (vedi [Aggiornamenti](#aggiornamenti)) |
| Base di conoscenza: Verifica con | script | Come conta la verifica della base di conoscenza quando la avvia la sua pagina: `script` (Node; esatto, meno token) o `model` (senza Node; più token, meno esatto). `off` non mostra numeri dal vivo nella pagina, solo quelli dell'ultimo rapporto, e nessuna automazione (vedi [Base di conoscenza](#base-di-conoscenza)) |
| Base di conoscenza: Automazione | attiva | Ricalcola i numeri della pagina della base di conoscenza a ogni avvio, dopo un turno che ha modificato un file della base di conoscenza, e al suo timer; un problema mette un `▲` giallo accanto a `t`. Legge soltanto file e non costa token |
| Base di conoscenza: Timer | 10 | Con l'automazione attiva, ricalcola anche ogni tot minuti (0, 5, 10 o 30), così che si veda anche una modifica fatta in un altro editor |
| Base di conoscenza: Verifica da sé | disattivata | Con l'automazione attiva, a un nuovo problema il mod avvia da sé la verifica rapida, una volta per ogni stato della base di conoscenza, quando Claude è inattivo. Costa token |
| Base di conoscenza: Impara da sé | disattivata | Dopo che la conversazione è stata compattata, il mod avvia da sé l'apprendimento alla fine del turno, una volta per compattazione. Costa token |
| Dieta dei token | attiva | Misura ciò che ogni richiesta porta e che questo progetto non usa mai, dalle trascrizioni locali del progetto; nessun token (vedi [Dieta dei token](#dieta-dei-token)) |
| Dieta dei token: Segno di ciclo | attiva | `↻n` accanto a un agente quando lo stesso errore è tornato n volte nelle sue ultime 40 chiamate; osserva soltanto |
| Dieta dei token: Escludi strumenti | attiva | Propone gli strumenti e i server MCP che il progetto non ha mai usato; `► escludi` ne toglie uno dalle sessioni di questo progetto, `↺ ripristina` lo riporta. Disattivata: nulla viene proposto o escluso |
| Compattazione: Soglia | 50 | A fine turno, da questa quota (%) della finestra di contesto, il pannello dice che compattare conviene: il `▾` dell'intestazione pulsa, un suono e un avviso una volta. Da 20 a 90 a passi di 5, o disattivata; mai prima che il contesto sia cresciuto di 200k token sopra l'ultima base (vedi [Compattazione a una soglia](#compattazione-a-una-soglia)) |
| Compattazione: Da solo | attiva | Alla soglia il mod esegue da sé `/compact` a fine turno, invece del suggerimento; mai mentre lavora un subagente o un'esecuzione di workflow. Costa una chiamata di riassunto, e i dettagli vanno persi |
| Compattazione: Avviso | attiva | L'avviso del suggerimento, una volta per ciclo; nessuno mentre il mod compatta da solo. Il suo suono è nella pagina dei suoni (`Compattazione`) |

### Globale o solo questa sessione

Cosa imposta il pannello, e quanto dura:

| Conservato | Cosa | Dove |
|---|---|---|
| **Globale**, ogni sessione | le opzioni qui sopra | Le impostazioni utente di Claude Code (`pluginConfigs`) |
| | la lingua del pannello (`▾en`) | l'archivio proprio del mod |
| | il modello (`▾Opus 5.5`), l'effort (`▾xhigh`) e l'advisor (`◆ ▾Fable`) della sessione | Le impostazioni di Claude Code: il pannello esegue `/model`, `/effort` e `/advisor`, che li salvano come predefiniti per le nuove sessioni |
| | se gli agenti finiti (`f`) e il log (`l`) si mostrano | l'archivio proprio del mod |
| | quando è stata eseguita l'ultima verifica degli aggiornamenti (una volta al giorno, vedi [Aggiornamenti](#aggiornamenti)) | l'archivio proprio del mod |
| **Questo progetto** | la modalità di apprendimento e i limiti di dimensione della base di conoscenza | la policy del progetto, `AI/README.md`, che la pagina della base di conoscenza cambia (con un backup sotto `AI/.kb/`); chiunque lavori sul progetto la condivide una volta che è committata |
| | quale stato della base di conoscenza il mod ha verificato da sé (Base di conoscenza: Verifica da sé) | l'archivio proprio del mod, per cartella del progetto |
| | la misurazione della Dieta dei token, gli strumenti che hai escluso o tenuto | l'archivio proprio del mod, per cartella del progetto |
| **Solo questa sessione** | il modello e l'effort che ricevono i nuovi subagenti (`agenti  modello: ▾auto   effort: ▾auto`) | l'archivio proprio del mod, per sessione: un `/resume` li riporta, una nuova sessione parte su `auto` |
| | un subagente in corso portato su un altro modello | quell'agente, finché è in esecuzione |
| | l'effort inviato con un messaggio a un subagente | le richieste successive di quell'agente |
| | le impostazioni della compattazione, dove nella pagina del contesto vale `Questa sessione` (l'impostazione predefinita) | il registro della sessione: un `/resume` le riporta; una nuova sessione parte con una copia di quelle globali |
| | le esecuzioni di workflow aperte o ripiegate, la vista mostrata (albero, un aiuto, una pagina) | fino alla fine della sessione |

## Aggiornamenti

Claude Code aggiorna i plugin da un marketplace solo dove quel marketplace ha l'aggiornamento automatico attivo, e per i marketplace diversi da quelli ufficiali è disattivato. Perciò il mod controlla da sé:

- **Quando:** una volta al giorno, quando parte una sessione interattiva; non trattiene mai l'avvio.
- **Come:**
  1. `claude plugin list --json` gli dice la versione installata, e se è venuta da un marketplace. Una copia eseguita da una cartella (`--plugin-dir`) non viene mai aggiornata.
  2. Una richiesta legge la versione nel `plugin.json` del repository su GitHub.
  3. Solo quando quella è più alta esegue `claude plugin update forge-agent-tree@<marketplace>`.
- **Poi:** un avviso dice che la nuova versione è installata; `/reload-plugins` o un riavvio la carica. Se l'aggiornamento fallisce, l'avviso dà il comando da eseguire a mano, e quella versione non viene riprovata.
- **Disattivato:** l'opzione Aggiornamento automatico (la pagina delle opzioni, o `/config`), oppure una qualsiasi di queste impostata: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Privacy:** cosa invia la verifica e a chi è in [PRIVACY.md](../PRIVACY.md).

Anche l'aggiornamento automatico di Claude Code può essere attivato per questo marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → enable auto-update.

## Base di conoscenza

Claude Code carica il file di istruzioni di un progetto (`CLAUDE.md`, e ciò che importa) in ogni sessione e in ogni agente che avvia. Il mod porta quattro skill che tengono quel file piccolo e aggiornato:

- **`forge-kb-init`** imposta un piccolo nucleo (`AGENTS.md`) con una mappa di file tematici, che un'attività legge solo quando le servono, una policy e una regola di apprendimento. Pone qualche domanda, propone i file e li scrive solo dopo la tua approvazione. Non sovrascrive mai.
- **`forge-kb-check`** verifica dimensioni, ripetizioni, testo vecchio, contraddizioni e riferimenti morti, e dice se lasciarlo, riordinarlo o dividerlo. Legge soltanto.
- **`forge-kb-learn`** conserva ciò che una sessione ha insegnato, con una soglia rigorosa e con prove. Scrive da sé e lo registra nel log, o prima propone, come dice la policy del progetto.
- **`forge-kb-optimize`** divide il nucleo dove conviene: prima stima, dalle attività recenti del progetto stesso, ciò che esce dal nucleo contro ciò che le attività rileggerebbero, e sposta il testo parola per parola solo dove il bilancio conviene. Divide anche i file tematici oltre il loro limite di dimensione, su un solo livello e per sezioni, riordina ciò che la verifica ha trovato e, su richiesta, passa in rassegna ogni riga. Scrive solo dopo la tua approvazione, con un backup.

Premi `t`, poi `Base di conoscenza`. La pagina mostra ciò che ogni sessione carica, il verdetto dell'ultima verifica e cosa è cambiato da allora, con un pulsante per ogni skill, e la modalità di apprendimento e i limiti di dimensione della policy. Finché la base di conoscenza non è configurata, al suo posto un blocco `Primi passi` numera i passi e segna quello da fare. Un'esecuzione è un normale turno della tua sessione e costa token. Nulla parte da sé a meno che tu non attivi una delle due opzioni.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Video: la base di conoscenza, 1 minuto e 19 secondi"></a></p>

**La base di conoscenza** (1:19). Init chiede e propone, una verifica dà il suo verdetto, il lavoro la arricchisce e l'ottimizzatore pianifica una divisione.

Tutto su di essa, dalla prima configurazione ai verdetti, è in [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.it.md).

## Dieta dei token

Ogni richiesta porta gli strumenti della sessione, l'elenco degli strumenti che può caricare a richiesta, le istruzioni dei server MCP e l'elenco delle skill, che il lavoro li usi o no. La Dieta dei token misura, dalle sessioni del progetto stesso sulla tua macchina, ciò che ogni richiesta porta e il progetto non usa mai, in token a richiesta e come costo di una settimana.

- **Gli strumenti e i server MCP** che nessuna sessione ha usato in almeno 10 sessioni in due settimane vengono proposti: `► escludi` ne toglie uno dalle sessioni di questo progetto, `✕ tieni` ferma la proposta, `↺ ripristina` ne riporta uno. Una conversazione in corso tiene i suoi strumenti fino alla sua prossima compattazione, così la sua cache regge.
- **Il segno di ciclo:** `↻3` accanto a un agente quando lo stesso errore è tornato tre volte nelle sue ultime chiamate. Osserva soltanto.
- **Nessuna chiamata al modello, nessun token, nessun file scritto.** La superficie di lavoro, i tuoi strumenti e il web non vengono mai proposti.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Video: la Dieta dei token, 1 minuto e 34 secondi"></a></p>

**La Dieta dei token** (1:34). Ciò che ogni richiesta porta e il progetto non usa mai: escluso con una pressione, e restituito con la stessa facilità.

Premi `t`, poi `Dieta dei token`. Tutto su di essa è in [TOKEN_DIET.md](TOKEN_DIET.it.md).

## Compattazione a una soglia

Ogni richiesta legge l'intera conversazione dalla cache dei prompt. Su una finestra da 1M una conversazione può crescere fino a centinaia di migliaia di token prima che Claude Code la compatti da solo (vicino al limite della finestra, o dopo circa un'ora di inattività), e ogni richiesta la paga tutta. Una compattazione lascia al suo posto un riassunto, così le richieste successive portano meno.

- **Da solo per impostazione predefinita:** a fine turno, dove il contesto ha raggiunto la soglia (50% per impostazione predefinita), il mod esegue da sé `/compact`, senza suono né avviso; il log lo annota.
- **Un suggerimento, con un interruttore:** con `Da solo` disattivato, pulsa invece il `▾` dell'intestazione, la pagina del contesto dice quanto fa risparmiare a una richiesta compattare ora, e arrivano una volta un suono e un avviso. Decidi tu: la riga `Contesto` della pagina compatta dopo una conferma.
- **Solo dove conviene:** mai prima che il contesto sia cresciuto di 200k token sopra l'ultima base (ciò che una richiesta portava subito dopo l'ultima compattazione), mai sopra il 90% (prima viene quella di Claude Code), non mentre lavora un subagente o un'esecuzione di workflow, e non entro 10 minuti dall'ultima compattazione. Su una finestra da 200k questo non accade quasi mai, e lì basta la compattazione di Claude Code.
- **Globale o questa sessione:** le impostazioni sono quelle proprie di questa sessione (l'impostazione predefinita), o le opzioni globali (`/config`). Una sessione parte con entrambe uguali e le conserva attraverso un `/resume`. Una modifica fatta nella pagina resta in questa sessione; per cambiarle per le nuove sessioni, scegli prima `Globale`, o impostale in `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Video: la pagina del contesto, 1 minuto e 4 secondi"></a></p>

**La pagina del contesto** (1:04). A che punto è la conversazione, una compattazione alla soglia a fine turno, o solo un suggerimento.

Una compattazione costa una chiamata di riassunto, e i dettagli vanno persi: Claude potrebbe rileggere dei file. Premi `t`, poi `Contesto`. Tutto ciò che la riguarda è in [CONTEXT.md](CONTEXT.it.md); come ne abbiamo fatto i conti su trascrizioni reali, in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.it.md#compattazione-a-una-soglia).

## Ottimizzazione dei token

Stiamo lavorando a modi per spendere meno token senza peggiorare le risposte.

- **L'ottimizzazione della base di conoscenza** tiene piccolo ciò che ogni sessione carica: un nucleo, e file tematici letti solo quando un'attività ne ha bisogno. La configurazione, la verifica, l'apprendimento e l'ottimizzatore vengono con il mod (vedi [Base di conoscenza](#base-di-conoscenza)); il metodo funziona anche a mano.
- **La Dieta dei token** misura ciò che ogni richiesta porta e un progetto non usa mai, ed esclude gli strumenti inutilizzati con una pressione (vedi [Dieta dei token](#dieta-dei-token)).
- **La compattazione a una soglia** compatta la conversazione appena compattare conviene (attiva per impostazione predefinita) o, con quell'interruttore disattivato, dice quando conviene (vedi [Compattazione a una soglia](#compattazione-a-una-soglia)).
- **I suggerimenti di delega** sono ancora allo stadio di ricerca. Quando un'attività si può dividere, il modello ne affiderebbe parti a dei subagenti, ciascuno su un modello e un livello di effort adatti alla parte.

La documentiamo apertamente: il metodo, le misurazioni, i costi e gli errori sono in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.it.md).

## Sviluppo

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

File:
- `hooks/register.tsx`: gli hook.
- `hooks/model.ts`: i cambi di stato come funzioni pure.
- `hooks/layout.ts`: il pannello come righe dimensionate sulle sue colonne e righe.
- `hooks/format.ts`: nomi, numeri e larghezze; i tempi nella lingua del pannello.
- `hooks/words.ts` e `hooks/langs-*.ts`: le parole del pannello in ciascuna delle sue 24 lingue.
- `hooks/update.ts`: la verifica giornaliera degli aggiornamenti, come decisioni pure.
- `hooks/kb/`: le decisioni della base di conoscenza come funzioni pure, condivise dagli script delle skill e dal pannello.
- `scripts/`: l'ingresso Node delle skill (Node 22.18 o successivo); legge e scrive soltanto file.
- `skills/forge-kb-*/`: le skill della base di conoscenza.
- `types/index.d.ts`: il contratto di `$.state`.

## Parole chiave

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

## Sostieni il progetto

**Agent Tree // Forge** è sviluppato e mantenuto in modo indipendente e fornito gratuitamente.

Se questo plugin ti fa risparmiare tempo di sviluppo, aiuta la tua attività o rende più facile il tuo lavoro quotidiano, considera di dare al repository una ⭐ su GitHub.

- ⭐ [Metti una stella al repository](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Condividi il tuo feedback e le tue esperienze
- 🐛 [Segnala bug e suggerisci miglioramenti](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Consiglia il plugin ad altri sviluppatori
- ☕ Considera di sponsorizzare il suo sviluppo continuo

Anche una semplice stella su GitHub è un modo significativo per dire grazie.

**L'open source è libero da usare, ma non è gratuito da creare e mantenere.**

---

## Licenza

Apache-2.0
