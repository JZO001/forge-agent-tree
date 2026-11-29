# Note di rilascio

## 0.2.0 (2026-11-30)

Le skill della base di conoscenza, la pagina delle ottimizzazioni, la dieta dei token e la compattazione dal pannello.

- **Skill della base di conoscenza:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` e `/forge-kb-optimize` impostano, verificano, fanno crescere e dividono i file di istruzioni che Claude Code carica in ogni sessione (vedi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.it.md)).
- **La pagina delle ottimizzazioni** (`t`): una riga per ogni tecnica, la base di conoscenza, il contesto e la dieta dei token, ognuna con la propria pagina.
- **La pagina della base di conoscenza:** ciò che ogni sessione carica, il verdetto dell'ultima verifica, un pulsante per ogni skill, un avvio guidato per una nuova base di conoscenza, i limiti di dimensione propri di ogni progetto e opzioni per verificare o imparare da sola (disattivate di default, perché costano token).
- **La dieta dei token:** misura ciò che ogni richiesta porta senza che il progetto lo usi, ed esclude con una pressione gli strumenti e i server MCP inutilizzati (`► escludi`, `↺ ripristina`). Un agente che continua a incappare nello stesso errore riceve un `↻` giallo e il conteggio (vedi [TOKEN_DIET.md](TOKEN_DIET.it.md)).
- **Prove per le regole:** l'apprendimento scrive un piccolo rilevatore per ogni regola che aggiunge, e la verifica segnala le regole che le sessioni recenti contraddicono.
- **Compattazione dal pannello:** il `▾` prima della quota di contesto apre una conferma, `► compatta ora`.
- **Compattazione a una soglia:** la pagina del contesto mostra quando conviene compattare. Di default il pannello dà un suggerimento (il `▾` pulsa, un suono e una notifica una sola volta); con un interruttore attivo, il mod compatta da solo alla fine di un turno. Le impostazioni possono essere globali o proprie di questa sessione.
- **Ogni pagina ha un aiuto proprio,** e ogni aiuto o pagina più alta del pannello si sfoglia con `j` e `k`.
- **I colori delle pagine:** ciò che si può premere è ciano con il suo segno; un risultato prende il colore di ciò che significa.
- **La luce in corsa delle barre** è una tinta molto chiara del colore della barra stessa, più facile da vedere.
- **Una compattazione viene rilevata senza agganciare `session.compact`,** così l'hook di un altro plugin su quell'evento non porta più una notifica a ogni compattazione.
- **Le guide** sono passate in `docs/` e sono tradotte in tutte le 24 lingue del pannello, il README compreso, con una riga di lingue in cima; l'aiuto di una pagina rimanda alla sua guida nella lingua del pannello.

## 0.1.1 (2026-11-23)

Correzioni emerse da un test dal vivo della prima versione, più una nuova lingua.

- **I cambi di tema raggiungono subito l'HUD.** L'aspetto (tema, movimento ridotto) viene letto ogni secondo, così `/theme` ricolora il Forge HUD entro un secondo invece che fino a 10.
- **La riga sopra il prompt** (a pannello chiuso) viene riscritta dopo quella di token-weather: la parola del meteo, la quota di contesto, lo sparkline e la variazione dell'ultimo turno, con la barra del contesto al posto delle strisce di token-weather. Quando la riga di token-weather è visibile, la nostra si fa da parte; la parte degli agenti compare solo finché qualcosa lavora o attende.
- **Sfogliare con la tastiera mantiene l'anello del focus sui pulsanti di scorrimento.** Premere più volte `▼` fa avanzare la pagina, `+ n more` atterra su `▼` e l'anello non salta più sul `✎` di una riga né sulla riga dei tasti.
- **Una nuova opzione, Intervallo tra notifiche** (pagina delle notifiche e `/config`): il tempo tra due notifiche dello stesso tipo, `0`, `5`, `10` (predefinito), `20`, `30` o `60` s. Prima era fisso a 30 s, che tratteneva troppo a lungo un secondo "Turn complete". L'attesa dell'host segue l'intervallo.
- **La fine del turno principale notifica e suona solo per un turno avviato da te.** Premere Esc, o il risveglio di un'attività in background o di un prompt pianificato, chiude un turno in silenzio.
- **Il lavoro che attraversa `/clear` o `/resume` non va più perso.** Le esecuzioni di workflow in corso (intere, con i loro agenti finiti) e gli agenti in corso passano al nuovo albero.
- **Un agente in attesa del tuo permesso ora risulta in attesa.** L'elenco del motore segnala un agente simile come in corso per tutta la durata del dialogo, perciò la riga teneva lo spinner. Ora la riga mostra il `‖` giallo lampeggiante circa un secondo dopo l'apertura del dialogo, con la voce nel log, il sonar e la notifica "Agent waiting", e torna al lavoro quando rispondi. In modalità automatica le decisioni del classificatore non mostrano attesa.
- Il **croato** (`hr`) si aggiunge alle lingue: 24 in tutto.
- Le note di rilascio (questo file) e la riga della versione nell'aiuto.

## 0.1.0 (2026-11-20)

Prima versione.

- Il pannello laterale **Agent Tree // Forge**: gli agenti della sessione come albero dal vivo, con l'intestazione (modello, effort, contesto, limiti, advisor, team), il log e la riga dei tasti.
- Pannelli di scelta per il modello principale, l'effort e l'advisor, per i nuovi subagenti e per un subagente in corso; messaggi a un subagente.
- Le esecuzioni di workflow come una riga ciascuna, chiuse o aperte; l'intero albero una pagina alla volta.
- L'aspetto Forge HUD con il suo movimento, e suoni sci-fi.
- Notifiche (il canale personale dell'utente, una notifica di Windows dove Claude Code non ne ha una), ogni evento con il proprio interruttore.
- 23 lingue, temi chiaro e scuro, un interruttore per il movimento ridotto.
- Una verifica giornaliera facoltativa di una versione più recente, disattivabile con l'opzione Aggiornamento automatico.
