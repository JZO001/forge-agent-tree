# Note di rilascio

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
