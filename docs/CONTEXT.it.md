# Contesto

> **Novità della 0.2.0.** La pagina del contesto nel pannello: il contesto della conversazione a colpo d'occhio, una compattazione con una pressione e, una volta che il contesto è cresciuto fino al punto in cui compattare conviene, la compattazione stessa, oppure, con un interruttore, solo un suggerimento. Legge ciò che Claude Code riporta sulla sessione. Dalla 0.2.1 la sua modalità automatica è attiva per impostazione predefinita: esegue `/compact`, una chiamata di riassunto che costa token. Se la disattivi, la pagina non esegue nulla che costi token, a meno che tu non confermi una compattazione.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Video: la pagina del contesto, 1 minuto e 4 secondi"></a><br>Un video di 1:04, con narrazione in inglese.</p>

Ogni richiesta che Claude Code invia porta l'intera conversazione. La cache dei prompt rende economico ogni token, ma la conversazione viene riletta a ogni richiesta, così una conversazione lunga costa di più a ogni turno. Una compattazione sostituisce la conversazione con un riassunto, e ogni richiesta successiva porta meno. Claude Code compatta da solo soltanto vicino al limite della finestra di contesto, o dopo circa un'ora di inattività. Su una finestra da 1M questo lascia un lungo tratto in cui ogni richiesta paga diverse centinaia di migliaia di token.

La pagina del contesto mostra a che punto è la conversazione, e dice quando una compattazione farebbe risparmiare più di quanto costa. Come ne abbiamo fatto i conti su trascrizioni reali è in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.it.md#compattazione-a-una-soglia).

## Indice

- [Cosa fa una compattazione](#cosa-fa-una-compattazione)
- [Primi passi](#primi-passi)
- [Come funziona](#come-funziona)
  - [La soglia e la base](#la-soglia-e-la-base)
  - [Quando aspetta](#quando-aspetta)
  - [Il suggerimento](#il-suggerimento)
  - [Da solo](#da-solo)
- [Le impostazioni](#le-impostazioni)
  - [Globale o questa sessione](#globale-o-questa-sessione)
- [Cosa guadagni, e quando](#cosa-guadagni-e-quando)
- [La pagina del pannello](#la-pagina-del-pannello)
- [Rischi](#rischi)
- [Cosa non fa](#cosa-non-fa)
- [Costo e dati](#costo-e-dati)

## Cosa fa una compattazione

- **Ogni richiesta legge l'intera conversazione** dalla cache dei prompt. Su Claude Opus 5.5 una lettura della cache costa $0.20 al milione di token, quindi una conversazione di 450k token costa circa $0.09 a richiesta solo per essere letta, prima di qualsiasi lavoro.
- **`/compact` invia la conversazione al modello una volta e chiede un riassunto.** La conversazione prosegue dal riassunto. Nella nostra verifica dal vivo, 452 567 token sono diventati 17 005 in 48 secondi, per circa $0.41.
- **Ciò che una richiesta porta subito dopo è la base:** gli strumenti, le istruzioni e il riassunto. Nelle nostre trascrizioni era di 67–139k token.
- **Una compattazione ha il suo prezzo:** la chiamata di riassunto, la nuova base scritta nella cache, un'attesa (83 secondi di mediana nelle nostre trascrizioni), e dettagli che vanno persi, così Claude potrebbe rileggere dei file.
- **Claude Code compatta da solo** vicino al limite della finestra (al 93–97% nelle nostre trascrizioni), e dopo circa un'ora di inattività, poco prima che la cache scada.

## Primi passi

Premi `t` nel pannello, poi `Contesto`. Non c'è nulla da configurare: per impostazione predefinita il pannello compatta da solo al 50%, con le impostazioni proprie di questa sessione.

1. La prima riga della pagina, `Contesto`, mostra la quota e i token. Premila per compattare ora: un pannello ti chiede di confermare (`► compatta ora`).
2. Alla soglia il pannello esegue `/compact` alla fine del turno; il log lo annota.
3. Per decidere tu, disattiva `Da solo`: arriva invece un suggerimento (un avviso, un rintocco discendente, il `▾` dell'intestazione che pulsa), e tu apri la pagina e decidi.

Il `▾` prima della quota del contesto nell'intestazione apre la stessa conferma dall'albero.

## Come funziona

### La soglia e la base

Alla fine di ogni turno principale, il pannello legge il contesto che Claude Code ha misurato per quel turno, e lo confronta con un punto:

- **Il punto** è il maggiore di due valori: la quota della finestra data dalla soglia (50% per impostazione predefinita), e l'ultima base più 200k token.
- **Mai sopra il 90%:** lì viene prima la compattazione di Claude Code, quindi il pannello la lascia fare.

Tre esempi, con una base di 78k token:

| Finestra | Soglia | Il punto |
|---|---|---|
| 1M | 50% | 500k token (la soglia) |
| 1M | 20% | 278k token (la base + 200k) |
| 200k | qualsiasi | nessuno: la base + 200k sta sopra il 90%, quindi basta la compattazione di Claude Code |

**La base** è la prima richiesta misurata dopo una compattazione. Finché non si vede una compattazione, è la prima misurazione della sessione, al massimo 100k token (una sessione ripresa o ricaricata misura prima l'intera conversazione). Tra una compattazione e la richiesta successiva non c'è ancora: la pagina dice `misurata alla prossima richiesta`.

### Quando aspetta

Il pannello decide solo alla fine di un turno, e solo quando valgono tutte queste condizioni:

- il contesto è misurato, non la stima `~` che Claude Code dà prima di una risposta;
- nessun subagente o esecuzione di workflow è al lavoro: il suo risultato arriverebbe in una conversazione già riassunta;
- nessuna compattazione attende o è in corso;
- l'ultima compattazione risale ad almeno 10 minuti fa.

Quindi attivare `Da solo` non avvia nulla di per sé: decide la fine della risposta successiva. Una volta che il contesto ha superato il punto, la riga `Prossima` della pagina dice cosa arriva: `a fine turno: compattazione`, `a fine turno: suggerimento`, o `raggiunto` quando il suggerimento è già arrivato.

### Il suggerimento

Con `Da solo` disattivato, una volta per ciclo, cioè fino alla compattazione successiva, il pannello dice che compattare conviene:

- **un avviso:** `Contesto 52%: compattare ora fa risparmiare ~$0.08 a richiesta · ▾ nell’intestazione`;
- **un rintocco discendente** (`Compattazione` nella pagina dei suoni);
- **il `▾` dell'intestazione** prima della quota del contesto pulsa, fino a una compattazione;
- **la pagina del contesto** mostra in giallo con `▲` la quota della riga `Contesto`, e sotto `▲ conviene compattare: ~$0.08 in meno a richiesta`; anche la riga `Contesto` della pagina delle ottimizzazioni, e `t` nella riga dei tasti, mostrano un `▲`.

Il risparmio sono i token sopra la base al prezzo di lettura della cache del modello. È una stima, prima di ciò che la compattazione fa perdere.

### Da solo

Con `Da solo` attivo (l'impostazione predefinita), al punto il pannello esegue da sé `/compact` alla fine del turno, come se lo avessi digitato tu. Non arrivano né avviso né suono; il log lo annota (`compattato (auto · 45%)`). Se il comando non viene eseguito, un avviso dice perché.

## Le impostazioni

Nella pagina del contesto, sotto il suo stato:

| Impostazione | Predefinito | |
|---|---|---|
| `Soglia` | 50% | La quota della finestra da cui compattare conviene: dal 20% al 90% a passi di 5, o disattivata. |
| `Da solo` | on | Al punto il pannello esegue da sé `/compact` alla fine del turno, invece del suggerimento. Costa una chiamata di riassunto. |
| `Suono` | on | Il rintocco del suggerimento, una volta per ciclo. Lo attiva e disattiva anche la pagina dei suoni (`Compattazione`). |
| `Avviso` | on | L'avviso del suggerimento, una volta per ciclo. |

Con la soglia disattivata, le altre tre aspettano: sono attenuate e conservano i loro valori. Con `Da solo` attivo, il suono e l'avviso aspettano. In `/config` le opzioni sono `compactAt`, `compactAuto`, `soundCompact` e `compactToast`.

### Globale o questa sessione

La riga sopra di esse, `Impostazioni  ○ Globale  ● Questa sessione`, sceglie quali impostazioni valgono per questa sessione:

- **Globale:** le opzioni qui sopra, le stesse in ogni sessione, come le conserva `/config`. Una modifica fatta qui va in `/config`.
- **Questa sessione:** quelle proprie della sessione, separate da `/config`. Valgono per impostazione predefinita (dalla 0.2.1), quindi una modifica fatta qui resta in questa sessione.
- **Una sessione parte con entrambe uguali**, prese dalle opzioni globali così come sono in quel momento, con in vigore le proprie, e le conserva nel suo registro: un `/resume` prosegue con esse. Una modifica fatta in un'altra sessione raggiunge le sessioni nuove solo se è andata in quelle globali.

## Cosa guadagni, e quando

Un replay delle nostre trascrizioni locali ha stimato la regola prima che venisse costruita (il metodo e le tabelle sono in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.it.md#compattazione-a-una-soglia)):

- **Al 50%** ha fatto risparmiare il 15.2% del costo delle conversazioni principali nel repository che abbiamo misurato, aggiungendo 18 compattazioni e 24 minuti di attesa in 60 giorni; su tutti i progetti della stessa macchina, il 17.5%.
- **Al 40%** ha fatto risparmiare circa cinque punti percentuali in più, ma con circa la metà in più di compattazioni e di attesa (28 compattazioni invece di 18). Sotto il 40% il risparmio cresce appena.
- **Una compattazione si ripaga in fretta in una conversazione lunga.** Nella nostra verifica dal vivo una richiesta a 452k token costava circa $0.09 di lettura, e una alla nuova base di 78k circa $0.016. La compattazione, circa $0.41, si è ripagata dopo circa sei richieste.

Conviene di più nelle conversazioni lunghe su una finestra da 1M che proseguono dopo la compattazione. Conviene poco o nulla in una conversazione breve, in una sessione che sta per finire, o su una finestra da 200k, dove la guardia la tiene spenta. E può costare più di quanto fa risparmiare dove il lavoro ha bisogno dei dettagli appena discussi: un lungo filo di debug, una modifica a metà su molti file.

Le cifre del replay sono un limite superiore per i soldi: non vede i file riletti dopo una compattazione, i dettagli persi, né la qualità delle risposte. Dove questi contano di più, disattiva `Da solo`: il pannello allora dà solo un suggerimento.

## La pagina del pannello

Premi `t`, poi `Contesto`. La pagina, dall'alto:

| Riga | Cosa mostra |
|---|---|
| `Contesto` | La quota e i token rispetto alla finestra (`~` finché è una stima), `▲` e una quota gialla dal 75% o con il suggerimento. Premila per compattare, dopo una conferma. Mentre una compattazione attende o è in corso: `‖ in coda`, poi `compattazione`. |
| `▲ conviene compattare` | Con il suggerimento: quanto fa risparmiare a richiesta compattare ora. |
| `Base` | Ciò che una richiesta portava subito dopo l'ultima compattazione, o `misurata alla prossima richiesta`. |
| `Prossima` | Dove si trova il punto (`da ~500.0k`); una volta che il contesto lo ha superato, cosa arriva a fine turno; `quella di Claude Code, vicino al limite` dove il punto sta sopra il 90%. |
| `Ultima compattazione` | Quanto tempo fa, chiunque l'abbia avviata. |
| `Impostazioni` | Quali impostazioni valgono: `Globale` o `Questa sessione`. |
| `Soglia`, `Da solo`, `Suono`, `Avviso` | Le impostazioni in vigore, ognuna con una riga che la descrive. |

`h` apre l'aiuto della pagina, che spiega ogni riga; `t` torna alla pagina delle ottimizzazioni.

## Rischi

- **Una compattazione toglie dettagli.** Il modello potrebbe rileggere dei file, chiedere di nuovo, e a volte sbagliare. Il pannello compatta da solo per impostazione predefinita, e il suo aiuto dice quanto costa; dove il lavoro ha bisogno dei dettagli, disattiva `Da solo` per avere invece un suggerimento.
- **L'attesa.** Una compattazione richiede circa 80 secondi. Parte alla fine di un turno, e un messaggio che digiti nel frattempo aspetta in coda.
- **Il suggerimento potrebbe diventare insistente** se arrivasse spesso. La guardia sopra la base e l'intervallo di 10 minuti lo diradano, e arriva una volta per ciclo.
- **Claude Code potrebbe cambiare la propria compattazione.** Il tetto del 90% e la misurazione della base non dipendono da come compatta.

## Cosa non fa

- **Diversi livelli fissi.** La guardia sopra l'ultima base li sostituisce, su qualsiasi finestra.
- **Compattare i subagenti.** Solo la conversazione principale.
- **Compattare durante un turno.** Solo alla fine di un turno.
- **Cambiare le impostazioni o le variabili d'ambiente di Claude Code.** Le opzioni proprie sono del mod, in `/config`.
- **Compattare durante l'inattività.** Lo fa Claude Code da sé, dopo circa un'ora.

## Costo e dati

- **La pagina non costa nulla.** Legge l'uso che Claude Code riporta per la sessione; nessuna chiamata al modello, nessuna chiamata di rete.
- **Una compattazione costa una chiamata di riassunto**, eseguita nella tua sessione come se digitata: circa $0.41 a 452k token su Claude Opus 5.5 nella nostra verifica dal vivo (a prezzi API).
- **Cosa conserva:** le opzioni globali nelle impostazioni utente di Claude Code (`/config`), e i due insiemi di impostazioni di questa sessione nel registro della sessione, nell'archivio proprio del mod. Nessun testo della conversazione.
