# Note di rilascio

## 0.2.1 (2026-11-30)

Le impostazioni predefinite della pagina del contesto, due modifiche alla dieta dei token e i grandi file tematici della base di conoscenza.

- **L'ottimizzatore divide i grandi file tematici:** `► piano` ora prende anche ogni file tematico oltre il suo limite di dimensione e lo divide per sezioni, parola per parola, in file dello stesso livello; la mappa del nucleo nomina ogni nuovo file nella riga del suo genitore. Un file che non si divide, un file che una divisione lascerebbe oltre il limite e una divisione che lasci fuori restano interi, e non vengono riproposti finché non crescono di un decimo. `plan` con il percorso di un file lo ripianifica (vedi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.it.md)).
- **La verifica si assesta dopo un solo riordino:** i titoli e la riga d'intestazione di un file diviso non contano più come ripetizioni, e un rilievo che il riordino lascia così di proposito viene registrato e lasciato fuori dal verdetto finché il suo testo non cambia.
- **La pagina della base di conoscenza dice cosa fa:** le righe dell'ottimizzatore nominano la divisione dei file tematici, e che il passaggio completo riformula soltanto; `► piano` pulsa per un file tematico oltre il suo limite; una contraddizione compare sotto l'ultima verifica come decisione tua, e dove è la riga di apprendimento della policy, la pagina nomina la riga `Apprendimento` che la risolve. Mentre gira il turno di Claude, nulla nella pagina pulsa.
- **Un nucleo senza la regola di apprendimento non blocca più la pagina:** l'avvio guidato finisce quando c'è un nucleo con una policy. Una riga blu dice che Claude allora impara solo su richiesta. Dopo un `write` che non ha scritto nulla, `► scrivi` torna solo una volta.

- **Compattazione da sola per impostazione predefinita:** alla soglia il mod ora esegue da sé `/compact` alla fine di un turno (`Da solo` della pagina del contesto è attivo). Disattivalo per avere invece il suggerimento. Una compattazione costa una chiamata di riassunto, e i dettagli vanno persi.
- **Valgono per impostazione predefinita le impostazioni di questa sessione:** una nuova sessione parte con `Questa sessione` scelta nella pagina del contesto, quindi una modifica fatta lì resta in quella sessione. Per cambiare le impostazioni anche per le nuove sessioni, scegli prima `Globale`, o impostale in `/config`.
- **L'aiuto della pagina del contesto** lo dice.
- **La dieta dei token si attiene alla cartella del progetto:** quando un'opzione cambiava mentre Claude lavorava in una sottocartella del progetto, il mod scambiava quella sottocartella per il progetto. La pagina `Dieta dei token` allora non misurava nessuna sessione e non mostrava nulla di escluso, e gli strumenti esclusi tornavano nella sessione finché questa non veniva riavviata. Ora il mod si attiene alla cartella in cui la sessione è partita.
- **La dieta dei token, tutto in una volta:** nella pagina `Dieta dei token`, `► escludi tutti` accanto al nome di un gruppo esclude tutte le proposte di quel gruppo, e `↺ ripristina tutti` accanto a `Esclusi` li riporta tutti.
- **Video:** quattro brevi video, con narrazione in inglese, mostrano l'albero degli agenti, la base di conoscenza, la pagina del contesto e la Dieta dei token. Il README e le tre guide li collegano.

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
