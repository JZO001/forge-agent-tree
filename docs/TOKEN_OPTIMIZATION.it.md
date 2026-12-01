# Ottimizzazione dei token

Stiamo lavorando a modi per spendere meno token in Claude Code senza peggiorare le risposte. Questa pagina registra apertamente ogni tecnica, perché chiunque possa verificare le nostre affermazioni:
- cosa abbiamo fatto;
- cosa abbiamo misurato;
- quanto è costato;
- cosa è andato storto.

I metodi sono scritti per qualsiasi progetto. Le cifre vengono dai progetti che abbiamo misurato, e sono indicate come esempi.

| Tecnica | Stato |
|---|---|
| [Ottimizzazione della base di conoscenza](#ottimizzazione-della-base-di-conoscenza) | **Nel mod dalla 0.2.0.** Quattro skill e una pagina del pannello configurano la base di conoscenza di un progetto, la verificano, la tengono aggiornata e la ottimizzano (vedi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.it.md)). Un test di comportamento su attività di codifica reali ha trovato la divisione sicura per la qualità, mentre il suo risparmio dipendeva dal progetto ([Esempio 4](#esempio-4-test-di-comportamento-su-attività-di-codifica-reali-novembre-2026)), e una settimana di lavoro reale dopo la divisione di questo repository ha risparmiato il 20% del suo costo ([Esempio 5](#esempio-5-una-settimana-di-lavoro-reale-dopo-la-divisione-novembre-2026)), perciò l'ottimizzatore stima il bilancio prima di dividere ([Il bilancio dell'ottimizzatore](#il-bilancio-dellottimizzatore)). Il metodo qui sotto funziona anche a mano. Nulla che costi token parte se non lo avvii tu, o se attivi una delle due opzioni che sono disattivate per impostazione predefinita. |
| [Dieta dei token](#dieta-dei-token) | **Nel mod dalla 0.2.0.** Una pagina del pannello misura ciò che ogni richiesta porta e che le sessioni di un progetto non usano mai, propone con una pressione di escludere gli strumenti e i server MCP inutilizzati, e segnala un agente che continua a incappare nello stesso errore (vedi [TOKEN_DIET.md](TOKEN_DIET.it.md)). Non chiama alcun modello e non costa token. |
| [Compattazione a una soglia](#compattazione-a-una-soglia) | **Nel mod dalla 0.2.0.** A fine turno, dove il contesto ha raggiunto una soglia (50% per impostazione predefinita) ed è cresciuto di 200k token sopra l'ultima base, il pannello compatta da sé (attivo per impostazione predefinita dalla 0.2.1), o, con quell'interruttore disattivato, dice che compattare conviene (vedi [CONTEXT.md](CONTEXT.it.md)). Un replay di trascrizioni reali ha stimato il risparmio al 15–18% del costo delle conversazioni principali al 50%, prima di ciò che una compattazione fa perdere. |
| [Suggerimenti di delega: modello ed effort per i sotto-compiti](#suggerimenti-di-delega-modello-ed-effort-per-i-sotto-compiti) | **Ricerca, conclusa.** Tre passi sono misurati (novembre 2026). Il modello segue il suggerimento quando delega, ma delega di rado, e sulle attività da un solo prompt delegare non ha fatto risparmiare nulla. Sulle domande di ricerca, il modello piccolo a effort medium è rimasto entro la nostra soglia rispetto a quello grande al 3% del costo. In un test A/B su attività realistiche il modello ha delegato una volta in 60 sessioni, e né il suggerimento né l'instradamento da parte del mod hanno abbassato il costo ([Cosa ha mostrato il test A/B](#cosa-ha-mostrato-il-test-ab)). Non è stato costruito nulla. |

## Ottimizzazione della base di conoscenza

### Il problema

Claude Code carica il file di istruzioni di un progetto in **ogni** sessione: `CLAUDE.md`, e tramite esso `AGENTS.md`. Ogni subagente generico e ogni agente di workflow lo carica di nuovo. Un file così cresce con il progetto, finché la maggior parte riguarda solo poche attività. Nel primo repository che abbiamo misurato aveva raggiunto 91 KB, circa 30 000 token, caricati in ogni sessione e in ogni agente.

### L'approccio

- **Un nucleo piccolo** di cui ogni attività ha bisogno resta nel file di istruzioni.
- **I file tematici** (`AI/*.md`) prendono il resto, un argomento per file.
- **Una mappa** nel nucleo indica, per ogni file tematico, le attività prima delle quali leggerlo è obbligatorio.
- **"Always":** poche regole che ogni attività deve rispettare, e che sono trasversali agli argomenti, ricevono nel nucleo un riassunto di una riga, con un rimando al loro file.

Come le skill del mod impostano tutto questo e lo tengono in forma è in [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.it.md). Questo capitolo tratta altre due cose:
- il metodo per spostare in questa struttura un file di istruzioni esistente che è diventato grande, senza perdere nulla;
- come capire se lo spostamento è convenuto.

### Il metodo

1. **Backup.** Ogni esecuzione copia prima i file che toccherà. I file di istruzioni spesso sono ignorati da git o non committati, perciò non ci si può affidare a git per ripristinarli.
2. **Fai un inventario prima.** Spezza la base di conoscenza in elementi atomici, ciascuno una regola, decisione, fatto, lezione, procedura o riferimento. Ogni elemento ha:
   - un'affermazione di una frase;
   - una forza: must, should o info;
   - una citazione esatta dalla fonte, con la sua riga;
   - una data, chi l'ha decisa e il motivo, quando il testo li dà.

   Uno script verifica che ogni citazione esista alla lettera nella fonte e che ogni titolo e paragrafo sia coperto.
3. **Fase 1: sposta alla lettera.** Le sezioni si spostano nei file tematici senza modifiche. Sono testo nuovo solo la mappa del nucleo, i suoi riassunti di una riga ("Always") e le sue regole di lavoro. Poi uno script verifica che ogni riga non vuota del vecchio file esista ancora, invariata, nei nuovi file.
4. **Confronta dopo.** Poiché lo spostamento è alla lettera, la riga citata di ogni elemento si trova in modo meccanico. La sua condizione di caricamento viene dalla mappa:
   - **tenuto nel nucleo:** sempre caricato;
   - **retrocesso:** caricato solo al suo trigger;
   - **irraggiungibile:** nessun trigger porta a esso;
   - **perso.**
5. **Fase 2: condensa, con cura.**
   - **Cosa va via:** ripetizioni, testo vecchio, riferimenti a una sezione solo dal suo titolo, e prolissità.
   - **Cosa resta:**
     - una decisione di progetto, anche quando il codice la mette in atto, perché il codice non mostra che è un requisito;
     - ogni regola, numero, condizione, motivo e data.
   - **Il registro delle modifiche:** ogni modifica ci va, con il suo tipo, il vecchio testo parola per parola, il nuovo testo e il perché.
   - **Il controllo:** uno script verifica che ogni riga dei vecchi file o sia ancora lì o sia giustificata nel registro. Poi riproduce il registro: ogni modifica registrata, applicata al vecchio testo, deve dare esattamente il nuovo testo.
6. **Fai l'esame di conoscenza.** Le stesse domande vanno alla vecchia e alla nuova base di conoscenza, per vedere se il modello trova e applica ancora le regole (dettagli sotto).
   - Vale il suo costo dopo una divisione.
   - Dopo una condensazione, eseguilo solo sui file che si sono ridotti di almeno il 10%.

#### L'esame di conoscenza

- **Domande dal vecchio inventario:** alcune sul nucleo e su ogni file tematico. Il nostro primo esame aveva 60 domande, 8 sul nucleo e 4 per ogni file tematico.
  - **Domande a scenario** (44 su 60): una piccola attività realistica la cui risposta giusta dipende da una regola, senza nominarla. Per esempio: "aggiungi `started 3m ago` a una riga di agente: di che colore diventano `3m` e `ago`?"
  - **Domande di richiamo** (16 su 60).
  - Ogni domanda ha una chiave di risposta e una condizione "sbagliato se".
- **Due sandbox.** Entrambe sono cloni locali del repository senza remoto. Una contiene il vecchio file di istruzioni, l'altra il nuovo nucleo e i file tematici.
- **Sessioni headless nuove.** Ogni domanda gira in una nuova sessione `claude -p` in ciascuna sandbox, due volte:
  - sono disponibili solo gli strumenti Read, Grep e Glob;
  - nessun server MCP, e nessuna sessione salvata.

  Il log della sessione mostra quali file tematici il modello ha letto.
- **Valutazione alla cieca.** Una sessione separata in una cartella neutra valuta le quattro risposte a ogni domanda rispetto alla chiave. Le vede sotto etichette mescolate e non sa mai quale base di conoscenza ha scritto quale.
- **Regressione:** la vecchia base di conoscenza ottiene in media almeno mezzo punto in più, contando superato come 1, parziale come 0.5 e fallito come 0.

### Stimare il risparmio

Il risparmio si può stimare prima della divisione, dalla cronologia del progetto stesso, senza chiamate al modello. Claude Code conserva una trascrizione locale di ogni sessione (`~/.claude/projects/<project>/`). Ogni richiesta al modello in essa registra i suoi token:
- scritti nella cache dei prompt;
- letti da essa;
- input non in cache;
- output.

La stima riproduce quel lavoro passato come se fosse stato in vigore il nucleo più piccolo.

- **La differenza per caricamento (Δ):** di quanti token in meno è fatta la parte sempre caricata. Le dimensioni dei file danno una stima gratuita; due brevi esecuzioni headless, una per struttura, la misurano.
- **Quali richieste portano il file di istruzioni:**
  - lo caricano la sessione principale, i subagenti generici e gli agenti di workflow;
  - non lo caricano gli agenti di ricerca integrati (come Explore e Plan) e gli agenti guida.
- **Scritto o letto:**
  - A freddo, il file viene scritto nella cache. Vale per una nuova sessione o un nuovo agente, la prima richiesta dopo una compattazione e una cache scaduta. Con la durata di un'ora, una scrittura costa il doppio del prezzo di input.
  - A ogni altra richiesta viene letto, a una piccola frazione del prezzo di input.
  - L'utilizzo di ogni richiesta mostra quale dei due.
- **L'advisor** legge la trascrizione inoltrata senza cache, perciò ogni consulto paga il file al prezzo di input del modello advisor.
- **Cosa torna indietro:**
  - I file tematici che un'attività legge restano nel resto di quel contesto.
  - Leggerli può richiedere turni in più, e ogni turno in più rilegge l'intero contesto.

**Senza cronologia** (un progetto nuovo, o un file di istruzioni copiato da un altro progetto), non c'è nulla da riprodurre. La verifica mostra allora:
- il guadagno per evento: una richiesta in cache, un avvio a freddo, un nuovo agente, un consulto dell'advisor;
- sessioni d'esempio generiche, indicate come esempi.

Dice anche che non esistono ancora dati del progetto, e che vale la pena eseguire una stima vera dopo qualche giorno di lavoro.

#### Esempio: il primo repository

Questa è una proiezione, non una misurazione. Prende due giorni di lavoro sul repository prima della divisione ($497 ai prezzi API) e li ricalcola con le dimensioni dei file dopo di essa.

| File tematici letti per contesto | Risparmio netto | Resta positivo finché le letture aggiungono meno di |
|---|---|---|
| nessuno (il limite massimo) | 6.0% | 12.8% di turni in più |
| 2 | 5.0% | 10.7% di turni in più |
| 4 | 4.0% | 8.6% di turni in più |
| tutti i 13 | −0.2% | mai: perde anche senza turni in più |

- **Il limite massimo in token:**
  - 18% in meno scritti nella cache;
  - 6.5% in meno letti da essa;
  - 6.8% in meno di input advisor non in cache.
- **Le sessioni principali lunghe guadagnano poco.** Il loro contesto arriva a centinaia di migliaia di token, perciò 30 000 in meno sono una piccola quota, e le letture dalla cache costano poco.
- **Gli avvii a freddo guadagnano di più:** nuovi agenti, esecuzioni headless, una cache scaduta. Nelle brevi esecuzioni headless dell'esame, la nuova struttura è costata il 44% in meno a domanda.
- **Leggere ogni file tematico fa perdere.** La divisione conviene solo quando i trigger sono precisi.
- **Il netto dipende da due cose non ancora misurate su lavoro reale:**
  - quanti file tematici legge un contesto;
  - quanti turni questo aggiunge.

  Una misurazione successiva su sessioni reali con la nuova struttura sostituisce queste ipotesi. Come ogni stima qui, parte solo quando la chiedi. Una settimana dopo la divisione, la misurazione è arrivata: [Esempio 5](#esempio-5-una-settimana-di-lavoro-reale-dopo-la-divisione-novembre-2026).

### Cosa abbiamo imparato (e cosa deve fare uno strumento)

1. **Prima sposta alla lettera, condensa dopo.** Uno spostamento alla lettera si può dimostrare senza perdite con uno script: 502 righe su 502 nella nostra prima divisione. Una riformulazione non si può dimostrare così, perciò viene seconda, con un registro delle modifiche, dopo che la prima fase è approvata.
2. **Fai sempre un backup.** Nel nostro primo progetto i file di istruzioni erano ignorati da git, quindi git non li avrebbe ripristinati.
3. **Dai ai valutatori dell'inventario un solo criterio.**
   - I nostri sei valutatori, ciascuno su una sua porzione, hanno etichettato "must" tra il 12% e l'85% di testo descrittivo simile, perciò i conteggi non erano confrontabili.
   - Rivalutare tutto in un solo passaggio, con un solo criterio ed esempi condivisi, ha risolto: 703 must, 4 should, 254 info.
4. **"0 irraggiungibili" non dimostra nulla** quando la mappa e i file vengono dallo stesso elenco: ogni file è raggiungibile per costruzione. Solo i test di comportamento mostrano se un trigger scatta per un'attività reale.
5. **Controlla le righe di riassunto.** I riassunti di una riga del nucleo sono testo nuovo. Due dei nostri primi sette erano inesatti rispetto alla fonte. Le regole che avevano riportato male:
   - i nomi dei modelli e i segni non si traducono;
   - tre segni del meteo sono l'eccezione nota alla regola della singola cella.
6. **Nomina un trigger per argomento, non solo per file.**
   - Il nostro esame ha trovato due trigger che nominavano file ma non l'argomento. Una domanda sul logging delle notifiche non apriva mai il file delle notifiche, perciò il modello non conosceva una regola che vieta proprio quell'hook.
   - Allargare entrambi i trigger ha risolto.
   - Per una regola trasversale costosa da infrangere, un riassunto "Always" di una riga nel nucleo ha funzionato anche dove il file tematico non è stato aperto.
7. **Un singolo punteggio può nascondere una lacuna di conoscenza.**
   - Su una domanda, entrambe le versioni hanno fallito la chiave rigorosa. Ma la vecchia ha citato la regola che lo vieta e ha segnalato il conflitto, mentre la nuova non conosceva affatto la regola.
   - Valuta due cose separatamente: la risposta **conosce** la regola, e **la rispetta**.
   - Quando l'attività è in conflitto con una regola, segnalare il conflitto e chiedere conta come corretto.
8. **L'esame trova anche scostamenti tra la base di conoscenza e il codice.**
   - Nel nostro esame, la nuova versione ha aperto un test e ha riportato cosa fa davvero: verifica 7 larghezze. Il file di istruzioni diceva "ogni larghezza da 36 a 120", e la vecchia versione lo ripeteva.
   - Sembrava una regressione. Era una regola sbagliata, e abbiamo corretto il testo.
   - Uno strumento deve riportare questi casi come categoria a sé: la base di conoscenza e il codice sono in disaccordo.
9. **La valutazione è rumorosa.** La stessa risposta è stata valutata "superato" una volta e "parziale" un'altra, a seconda delle risposte valutate accanto. Ripeti ogni domanda, almeno due volte per versione, e conta una regressione solo quando è costante.
10. **L'esecutore deve rispettare esattamente il budget.**
    - La nostra prima riesecuzione ha contato due volte il costo delle esecuzioni precedenti e si è fermata dopo una sola. L'abbiamo corretto.
    - Eseguire tutte le prime prove prima di qualsiasi seconda prova significa che uno stop per budget lascia comunque ogni domanda risposta una volta in entrambe le versioni.
11. **Sperimenta in una sandbox.** Usa cloni locali senza remoto, nessun server MCP e strumenti di sola lettura, così che nessuna sessione di test possa fare push, pubblicare o scrivere da nessuna parte.
12. **I subagenti non possono sostituire le sessioni nuove.**
    - Un subagente lavora nella cartella del genitore, riceve le istruzioni come le riceve il genitore e ne eredita l'impostazione.
    - Solo una sessione headless separata mostra come si comporta una nuova sessione con una data base di conoscenza, e solo essa riporta i suoi token e costi esatti.
13. **Sii onesto sul risparmio.**
    - Nella conversazione principale il file di istruzioni viene letto dalla cache, che costa una frazione di centesimo a richiesta, perciò il risparmio lì è piccolo.
    - È maggiore dove partono molti agenti o la cache si raffredda, e ogni sessione guadagna spazio nel contesto.
    - Non promettiamo un guadagno di qualità.
    - Con un abbonamento non possiamo dire di quanto più lentamente si usino i limiti.
14. **Il grande guadagno è la divisione. Condensare è una correzione.**
    - In entrambi i progetti che abbiamo misurato, la divisione ha ridotto il testo sempre caricato dell'86% e del 69%.
    - Una condensazione accurata ha guadagnato lo 0.6% e il 2.2%.
    - Il suo valore è la correttezza: se ne vanno testo vecchio, contraddizioni e riferimenti sbagliati.
15. **Quindi lavora in quest'ordine:**
    1. verifica;
    2. dividi, quando il nucleo supera il suo limite di dimensione e gran parte appartiene a un solo argomento;
    3. poi riordina, a mano o guidato.
16. **Una riga della mappa si paga in ogni sessione.** Dalle solo il file e il suo trigger. In una delle nostre divisioni, una descrizione in ogni riga è costata 6 KB per sette righe.
17. **Riproduci il registro delle modifiche.** Un controllo delle righe non vede una modifica che attraversa più righe. Applicare ogni modifica registrata al vecchio testo deve dare esattamente il nuovo testo.
18. **La divisione non ha danneggiato la qualità su attività di codifica reali.** In 22 attività reali e 44 domande brevi su due progetti, la versione divisa ha infranto al massimo 0.25 regole in più a esecuzione, e non ha mai mancato una regola in modo costante. Due dei suoi trigger non sono scattati per un'attività che avrebbero dovuto coprire; li abbiamo stretti, e una riesecuzione ha letto entrambi i file.
19. **Se la divisione fa risparmiare denaro dipende da ciò che un'attività rilegge.** Il risparmio è ciò che esce dal nucleo; il costo è ciò che un'attività rilegge, più un turno per ogni file che legge. Dove 136 KB sono usciti dal nucleo, le attività reali sono costate il 20% in meno. Dove sono usciti 35 KB, e due piccoli file di essi venivano letti in ogni esecuzione, sono costate il 15% in più.
20. **Tieni nel nucleo ciò che serve a quasi tutte le attività, e metti in un solo file i piccoli file che si leggono insieme.** Un piccolo file che ogni attività legge non fa risparmiare nulla: finisce comunque nel contesto, e costa in più un turno.

### Esempio 1: la prima divisione (questo repository, novembre 2026)

> Questo repository tiene locali (ignorati da git) i suoi file di istruzioni, i suoi file tematici e la cartella di lavoro dell'ottimizzazione, perciò i file nominati qui non sono su GitHub. È insolito: la maggior parte dei progetti condivide la propria base di conoscenza nel repository, e Init del mod lo fa per impostazione predefinita.

Tutte le cifre vengono da un solo repository, Claude Opus 5.5 con le impostazioni dell'utente, e prezzi API. Con un abbonamento, lo stesso lavoro viene invece conteggiato sui limiti d'uso.

| | Prima | Dopo |
|---|---|---|
| File di istruzioni sempre caricato | 91 340 byte | 12 740 byte (nucleo) e 13 file tematici da 3–11 KB |
| Token di prompt di un'esecuzione headless minima | 71 962 | 42 031 (**29 931 in meno per caricamento**) |
| Punteggio dell'esame, dopo le correzioni nelle lezioni sopra | 0.96 | **1.00** |
| Costo dell'esame a domanda (media) | $0.214 | **$0.12** (44% in meno), con 5.5 turni invece di 3.1 |

- **La cifra dei token di prompt è un tetto lordo.** Viene da un'esecuzione per parte. Il risparmio netto per caricamento è circa 29 900 token meno ciò che l'attività legge dai file tematici.
- **Claude Code scrive la sua cache dei prompt con la durata di un'ora.** Su Opus 5.5 costa $8 per milione di token, il doppio del prezzo di input. Il costo di un'esecuzione coincideva al centesimo. Un avvio a freddo costa quindi circa $0.24 in meno con il nucleo più piccolo.
- **Il modello ha letto il file tematico a cui apparteneva una domanda nel 74–76% delle esecuzioni.** Dove non l'ha fatto, per lo più ha risposto comunque correttamente dal nucleo o dal codice.
- **Le 60 domande dell'esame sono brevi attività di domanda e risposta.** Una lunga sessione di lavoro può mostrare un rapporto diverso.

**Quanto è costato scoprirlo:**
- **L'inventario:** sei agenti paralleli, circa 796 000 token in tutto, più della nostra stima precedente per un'intera esecuzione.
- **Rivalutare la forza in un solo passaggio:** circa 164 000 token.
- **Scrivere l'esame:** circa 203 000 token.
- **Le due esecuzioni di misura:** $0.62.
- **L'esame:** circa $45, contando le esecuzioni, la valutazione, un test di fumo e un tentativo di riesecuzione difettoso che abbiamo scartato.

**Il costo una tantum dell'inventario e dell'esame è reale.** Se l'ottimizzazione si ripaga da sola va misurato su lavoro reale, non dato per scontato; una settimana di lavoro reale è misurata nell'[Esempio 5](#esempio-5-una-settimana-di-lavoro-reale-dopo-la-divisione-novembre-2026).

### Esempio 2: condensare la stessa base di conoscenza (novembre 2026)

Due giorni dopo la divisione, la base di conoscenza era cresciuta a 115 KB. Vi abbiamo eseguito la fase 2, con cura, come descrive [il metodo](#il-metodo), in una copia sandbox: una chiamata al modello per file, ciascuna a restituire il nuovo testo e il suo registro delle modifiche.

Cosa ne è venuto:
- **44 modifiche:** 16 riferimenti ora nominano un file, 14 ripetizioni sono diventate un rimando al file che contiene la regola, 9 passaggi vecchi e 5 prolissi.
  - Uno dei passaggi vecchi era un vero errore nel nucleo: contava ancora le lingue di prima che ne venisse aggiunta una.
- **Solo lo 0.6% più piccola** (654 byte su 114 KB). Il nucleo non si è accorciato affatto. Il guadagno è di qualità, non di token.
- **La verifica della base di conoscenza lo aveva previsto.** Quella verifica è ora la skill `forge-kb-check` (vedi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.it.md)). Il suo verdetto sul nucleo era "riordinalo a mano", non "dividilo" né "condensalo".
- **28 dei 1 162 elementi dell'inventario hanno avuto la formulazione toccata.** Un passaggio indipendente ne ha trovati 27 nel nuovo testo, riformulati o uniti. Il 28° era una frase di storia, rimossa di proposito e registrata. Nessuna regola è stata indebolita.
- **Abbiamo saltato l'esame completo.** Per la nostra stessa regola gira solo sui file che si riducono di almeno il 10%, e nessuno l'ha fatto.
- **Il costo:** $7.90 (l'inventario di ciò che era stato aggiunto dopo la divisione $1.45, la condensazione $5.56, il controllo indipendente $0.89).

**Cosa abbiamo imparato:** condensare una base di conoscenza appena divisa e tenuta a mano rende poco. Ci aspettavamo che convenisse su una cresciuta senza controllo per molto tempo. Su un secondo progetto, più grande, non è convenuto neanche così (sotto).

### Esempio 3: un secondo progetto, più grande (novembre 2026)

Abbiamo provato gli stessi passi su una copia di un secondo progetto, più grande. È privato, perciò qui si danno solo numeri; i suoi file, inventari e rapporti restano nella sandbox. Il suo file di istruzioni del nucleo era cresciuto a 50.8 KB, 3.3 volte il limite di dimensione predefinito di 15 KB. I suoi file tematici contenevano altri 1.56 MB.
- **Fase 1 sul nucleo** (uno spostamento alla lettera in nuovi file tematici):
  - La mappa della divisione veniva dalle due esecuzioni della verifica della base di conoscenza, unite e risolte da una chiamata al modello. Poi uno script ha spostato il testo.
  - **Il nucleo è passato da 50.8 KB a 15.5 KB (−69%).** Sette nuovi file tematici hanno preso il resto, e un controllo delle righe le ha trovate tutte 368.
  - Il verdetto della verifica è cambiato da "dividilo ancora" a "riordinalo".
- **Un errore lungo la strada.** Al primo tentativo il nucleo è uscito a 19.3 KB, perché ogni nuova riga della mappa portava una lunga descrizione: 6 KB per sette righe. Una riga della mappa si paga in ogni sessione, perciò ora porta solo il titolo e il trigger.
- **Fase 2, con cura, su un file tematico da 25 KB: solo il 2.2% più piccolo.**
  - 7 modifiche: 3 ripetizioni e 4 passaggi vecchi. Uno era una vera contraddizione: una vecchia regola contro una decisione successiva, che la verifica aveva segnalato anch'essa. La decisione successiva è rimasta, e la modifica è stata registrata.
  - Dei 216 elementi d'inventario del file, 9 hanno avuto la formulazione toccata: 7 ci sono, e 2 sono stati rimossi di proposito.
- **Un controllo migliore.** Il nostro controllo delle righe ha segnalato 3 righe come non registrate. Era cambiata solo la fine di ciascuna, e la modifica registrata attraversava più righe. Perciò ora riproduciamo anche il registro. Ha dato esattamente il nuovo testo, qui e per tutti i 14 file del primo repository.
- **Il costo:** $4.73 (la mappa della divisione $1.06, la verifica $0.45, la fase 2 $3.22).

**Cosa mostrano entrambi i progetti:**
- la divisione ha portato il grande guadagno: −69% del testo sempre caricato qui, −86% nel primo repository;
- una condensazione accurata ha guadagnato poco in token in entrambi (0.6% e 2.2%).

Le lezioni da 14 a 17 sopra vengono da questi due progetti.

### Esempio 4: test di comportamento su attività di codifica reali (novembre 2026)

L'esame dell'Esempio 1 poneva domande brevi. Questo test ha dato a entrambe le strutture della stessa base di conoscenza attività di codifica reali: lo stesso commit, lo stesso prompt, Claude Opus 5.5 a effort high, ogni attività due volte per struttura, ognuna eseguita in una nuova sessione headless nel proprio git worktree.

- **Le due strutture:**
  - **un solo file:** il nucleo con ogni file tematico accodato alla lettera; un controllo delle righe ha dimostrato che ogni riga c'era;
  - **divisa:** il nucleo con la sua mappa, e i file tematici accanto.
- **Cosa abbiamo misurato:**
  - **Funziona:** i controlli del progetto stesso (qui type check, validazione e 711+ test; nel secondo progetto la sua build e i test).
  - **Ha seguito le regole:** un elenco da 8 a 12 regole per attività, scritto prima delle esecuzioni, valutato da una chiamata al modello alla cieca che vedeva i diff sotto lettere casuali.
  - **Quanto è costato,** e il contesto più grande dell'esecuzione.
  - **Quali file tematici ha letto.**
- **La regola del verdetto è stata fissata in anticipo.** La divisione "conviene" se infrange al massimo 0.5 regole in più a esecuzione, non manca mai una regola in modo costante (infranta in entrambe le sue esecuzioni mentre la versione a un file non la infrange in nessuna), funziona non peggio e non costa di più.

| | Questo repository | Il secondo progetto |
|---|---|---|
| Nucleo, un file / diviso | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Uscito dal nucleo | 136 KB | 35 KB |
| Domande brevi (costo) | −44% (l'esame, Esempio 1) | −18%; ogni struttura ha dato 1 risposta più debole su 22 |
| Attività reali | 3 attività × 2 strutture × 2 esecuzioni | 2 attività × 2 strutture × 2 esecuzioni |
| Attività reali, costo | **−20%** | **+15%** |
| Attività reali, contesto più grande | −29% | +9% |
| Regole infrante a esecuzione, divisa meno un file | +0.17 | +0.25 |
| Mancanze costanti | nessuna | nessuna |
| Funziona | tutte le 12 esecuzioni hanno superato ogni controllo | ogni esecuzione valutata "buona" |
| **Verdetto** | **conviene** | **non conviene, per il solo costo** |

**Perché il costo si è rovesciato:**
- In questo repository un'attività ha letto 4 o 5 file tematici, 27–46 KB, molto meno dei 136 KB che la divisione aveva tolto dal nucleo.
- Nel secondo progetto erano usciti dal nucleo solo 35 KB. Un'attività di backend ha riletto 6 o 7 file, uno alla volta, e ha richiesto da 12 a 22 turni in più. Ogni turno rilegge di nuovo il contesto in cache: 1.35 milioni di token in cache invece di 1.0 milioni.
- Due piccoli file di regole, di circa 3 KB ciascuno, sono stati letti in tutte e quattro le esecuzioni divise, di backend e di frontend. In pratica ogni attività ne ha bisogno; nel nucleo sarebbero costati meno.
- Sulle domande brevi la divisione è stata più economica in entrambi i progetti, perché ci sono pochi turni e ogni chiamata porta il nucleo più piccolo.

**Due trigger mancati, poi corretti.** In questo repository, due file tematici non sono stati letti in nessuna delle due esecuzioni dell'attività a cui appartenevano: un'attività modificava un hook esistente senza aggiungerne uno, l'altra modificava una riga che disegna anche il secondo aspetto del pannello. Nessuno dei due ha causato più regole infrante della versione a un file. Abbiamo allargato entrambi i trigger per nominare questi casi, e una riesecuzione di entrambe le attività ha letto entrambi i file ($4.10).

**Errori nella misurazione:**
- **Il valutatore tagliava i diff lunghi.** I diff di un'attività erano circa 140 KB, perché le parole di una lingua stanno su una lunga riga, e il nostro valutatore tagliava il suo input a 60 KB. All'inizio ogni esecuzione di quell'attività è stata valutata con 5 regole infrante, perché il diff "non mostrava" il lavoro. L'esecutore ora abbina per chiave una lunga riga modificata alla sua vecchia versione, e mostra solo le voci cambiate (circa 31 KB, nulla tagliato). Quell'attività è stata valutata di nuovo.
- **Un controllo automatico era troppo rigido.** Si aspettava un file di lingua modificato. Un'esecuzione ha invece riutilizzato una parola esistente, cosa che il valutatore alla cieca ha giustamente accettato.
- **Il risultato di una prova a vuoto stava nella cartella dei risultati veri,** perciò il giro vero avrebbe saltato quella domanda. Le prove a vuoto ora scrivono nella propria cartella.
- **Una svista di procedura, non una lacuna di conoscenza:** nella riesecuzione, un'esecuzione non ha eseguito il type check dopo la sua ultima modifica, e ha lasciato un errore di tipo nel proprio nuovo test. La regola che ha infranto è nel nucleo, in entrambe le strutture.

**Il costo:** circa $65 ai prezzi API: le attività reali e la loro valutazione $26.0 qui e $19.6 nel secondo progetto, le domande brevi $13.7, la riesecuzione dei trigger $4.10, e la preparazione circa $1.6.

**Cosa significa per uno strumento:** dividere è sicuro per la qualità, ma il suo risparmio va stimato prima della divisione. La stima pesa ciò che esce dal nucleo contro ciò che le attività del progetto rileggerebbero. Una parte che serve a quasi tutte le attività resta nel nucleo, e le piccole parti lette insieme vanno in un solo file.

### Esempio 5: una settimana di lavoro reale dopo la divisione (novembre 2026)

La proiezione di [Stimare il risparmio](#stimare-il-risparmio) doveva presumere quanti file tematici legge un contesto, e quanti turni questo aggiunge. Una settimana dopo la divisione dell'[Esempio 1](#esempio-1-la-prima-divisione-questo-repository-novembre-2026), abbiamo riprodotto il lavoro reale di quella settimana in questo repository dalle sue trascrizioni locali, senza chiamate al modello. Ogni iterazione del modello conta così come si è svolta, con il nucleo e i file tematici letti fino a quel momento nel suo contesto. Di fronte c'è il nucleo in un solo file, che porta ogni file tematico a ogni iterazione, al prezzo che quell'iterazione ha pagato per il suo prompt.

| | Una settimana di lavoro reale (dal 2026-11-22 al 2026-11-29) |
|---|---|
| Contesti che portano la base di conoscenza | 125: 34 sessioni principali tra una compattazione e l'altra, 82 subagenti, 9 agenti di workflow |
| Iterazioni del modello | 5 339 |
| Il loro costo effettivo, ai prezzi API | $603.74, e $22.78 per l'advisor |
| Iterazioni che hanno scritto il prompt nella cache | 6.7% (3.4% nei due giorni riprodotti dalla proiezione) |
| File tematici letti da una sessione principale | 2.5 in media, 1 di mediana; nessuno in metà di esse |
| File tematici letti da un subagente | al massimo 1; nessuno in 34 su 91 |
| Turni che hanno solo letto file tematici | 29, lo 0.5% delle iterazioni, $3.20 |
| **Risparmio netto della divisione** | **$122.61, il 20.3% del costo effettivo** (32.6% come limite massimo, con ogni file tematico alla dimensione di oggi) |

- **Da tre a cinque volte la proiezione,** che dava il 4–6%. La differenza sono gli avvii a freddo: i nuovi subagenti, e una cache scaduta durante una lunga pausa, hanno scritto l'intero prompt nella cache due volte più spesso che nei due giorni riprodotti dalla proiezione. Una scrittura costa 25–40 volte una lettura per gli stessi token.
- **Le letture sono rimaste poche.** Metà delle sessioni principali non ha letto alcun file tematico, e i turni che ne leggevano solo uno sono stati lo 0.5% del lavoro. Nessuno dei due rischi indicati dalla proiezione si è presentato in un'intera settimana.
- **La quota si muove con il lavoro.** Dopo sei giorni era il 23.8%. La lunga conversazione principale dell'ultimo giorno, con diverse centinaia di migliaia di token di contesto, portava la base di conoscenza come piccola parte del suo prompt, e quattordici agenti di traduzione hanno letto un file tematico ciascuno.
- **I suoi limiti:** i file tematici sono cresciuti durante la settimana, e la loro dimensione in ogni momento è stimata su una retta tra tre punti misurati; non è stata una settimana media (molti subagenti, verifiche dal vivo, traduzioni); e misura il costo, non la qualità, che ha misurato l'Esempio 4.

### Il bilancio dell'ottimizzatore

La skill `forge-kb-optimize` (0.2.0) incorpora la lezione dell'Esempio 4. Prima di proporre una divisione, stima il bilancio per una sessione del progetto:
- **Il campione:** le 30 richieste più recenti del progetto, dalle sue trascrizioni locali. Il modello dice quali dei file previsti leggerebbe ogni attività; un'attività il cui testo non dice nulla sul suo argomento viene lasciata fuori. Senza lavoro registrato, il modello scrive da sé 15 attività tipiche.
- **Il guadagno:** ogni file spostato fa risparmiare i suoi token a ogni richiesta di una sessione che non lo legge.
- **Il costo:** una sessione che lo legge paga **4 turni in più**, ciascuno a rileggere il contesto della sessione; e la riga della mappa di ogni nuovo file viene caricata in ogni sessione.
- **Le regole:** un file che metà delle attività leggerebbe resta nel nucleo; i piccoli file letti insieme diventano uno.
- **Il verdetto:** una divisione viene proposta da un risparmio netto del 10% di ciò che il nucleo costa a una sessione.

**La calibrazione, gratuita, sulle esecuzioni dell'Esempio 4.** Ogni esecuzione contava come un'attività del campione, con i file che ha letto davvero:

| Turni in più a lettura | Questo repository | Il secondo progetto |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: dividi** | **−4.7%: lascia** |
| 6 | +52% | −26% |

- 4 è il più piccolo numero intero che dà a entrambi i progetti il loro segno misurato. Le esecuzioni stesse hanno impiegato 1.8 e 2.9 turni in più a lettura.
- Con le regole applicate, il secondo progetto ha tenuto nel nucleo i suoi due file di regole sempre letti e non ha proposto alcuna divisione. Le tre attività di codifica di questo repository modificavano tutte il pannello, perciò tre file tematici venivano letti in ogni esecuzione, e le regole li avrebbero tenuti nel nucleo.
- **Un campione di lavoro reale conta.** Nelle sessioni registrate di questo stesso repository (24), nessun file tematico è stato letto da più del 21% delle sessioni. Tre attività che toccano tutte la stessa area sono un campione scarso.

**La validazione** (esecuzioni headless, $3.23):

| Caso | Risultato |
|---|---|
| Il vecchio nucleo a un file di questo repository (91 KB) | "dividilo", +49.6%: il nucleo 89.5 → 10.3 KB, 8 nuovi file; la scrittura ha spostato 509 righe su 509 alla lettera |
| Il nucleo originale del secondo progetto (50.8 KB) | "lascialo com'è", +6.2%: le regole di cui ogni attività ha bisogno sono rimaste nel nucleo; il consiglio è di alzare il limite di dimensione |
| Una piccola base di conoscenza in ordine (2.9 KB) | niente da dividere; il passaggio completo non ha trovato nulla da correggere |
| La base di conoscenza divisa di questo repository | il riordino ha corretto i 4 riferimenti vecchi della verifica con 2 modifiche; il registro si è riprodotto esattamente |

Sono stati corretti quattro piccoli difetti che le esecuzioni hanno mostrato: uno script avviato tramite lo strumento shell sbagliato, un subagente che ha provato un comando shell invece di leggere, un messaggio poco chiaro per un elenco di modifiche vuoto, e un elenco che mostrava i primi 80 caratteri di una riga lunga, così una modifica a metà non si vedeva.

**File tematici oltre il loro limite di dimensione (0.2.1).** Sul secondo progetto il nucleo era in ordine dopo la divisione, ma i suoi file tematici erano cresciuti fino a 1.7 MB, 14 dei quali oltre il loro limite di dimensione di 25 KB, e nessun pulsante li toccava. Ora l'ottimizzatore divide anche quelli, su un solo livello e per sezioni, come una sessione aveva fatto per prima a mano su richiesta dell'utente. Ecco cosa hanno mostrato il progetto, la sua validazione e la verifica dal vivo su una copia presa prima di quella divisione a mano:
- **Lo spazio del nucleo conta.** Sulla copia, il primo piano ha tenuto ogni spostamento della divisione a mano ed è andato molto oltre: 62 nuovi file, le cui frasi nella mappa avrebbero portato il nucleo oltre il suo limite di dimensione. Ne sono state scritte quattro voci. Da quando gli viene detto quanto spazio ha il nucleo, il piano successivo ha proposto 7 nuovi file: il nucleo è cresciuto da 19.1 a 19.6 KB, entro il suo limite di 20 KB. Dei 13 file oltre il limite, ne ha divisi 5 e tenuti interi 8, ciascuno con il suo motivo (una sola sezione senza sottosezioni, o letto da nessuna sessione registrata).
- **La divisione di un file tematico rende poco in token.** Un file tematico si paga solo quando un'attività lo legge. Ognuna delle 5 divisioni è stata stimata come una piccola perdita, tra 8k e 128k token a sessione ($0.00–0.03), ed è stata proposta solo per il limite di dimensione. Il limite di dimensione ha comunque una ragione: lo strumento Read di Claude Code restituisce circa 25k token alla volta, quindi un file più grande non viene mai letto per intero.
- **La verifica girava in tondo.** Sul progetto, dopo la divisione a mano, ha contato 67 ripetizioni: 42 erano titoli che una divisione lascia al loro posto di proposito, 4 erano le righe d'intestazione dei nuovi file, 1 era il rimando di una sezione spostata, 19 erano voci della stessa forma che il riordino aveva già lasciato così due volte, e 1 era una vera ripetizione lasciata così di proposito. Ora la verifica lascia fuori i titoli e le righe d'intestazione, e un rilievo che il riordino lascia così viene registrato e lasciato fuori dal verdetto finché il suo testo non cambia. Sulla copia, dopo le correzioni, il verdetto si è assestato con un solo riordino.
- **Un giro, non due.** Il primo piano dal vivo ha lasciato 5 file oltre il limite dopo la sua divisione, perciò la verifica successiva ha chiesto un altro piano. Una divisione che lascia un file oltre il limite ora deve dividerlo ulteriormente oppure dire perché quel file resta intero, e una divisione che la persona lascia fuori viene registrata come tenuta intera.
- **Il costo:** la validazione su una copia, $11.21 in esecuzioni headless; la verifica dal vivo, circa $5.

### Limiti di questo esperimento

- **Un solo modello.** L'esame poneva domande brevi; il test di comportamento (Esempio 4) ha dato attività di codifica reali, ma solo 2 o 3 attività per progetto, ciascuna eseguita due volte per struttura.
- **L'esame è stato eseguito solo sul primo repository.** Il secondo progetto è stato controllato da una macchina e da un passaggio indipendente del modello, e ha partecipato al test di comportamento.
- **La fase 2 è stata eseguita** con cura, sulla base di conoscenza divisa del primo repository e su un file tematico del secondo progetto.
- **La stima del risparmio è una proiezione del lavoro passato,** non una misurazione del lavoro fatto con la nuova struttura.
- **Il valutatore è a sua volta un modello.**
- **Il bilancio dell'ottimizzatore è calibrato su due progetti** e una manciata di esecuzioni. Dopo una divisione, la sezione "Topic file reads" della verifica misura le letture reali.
- **Prossimo:** sessioni di lavoro reali con la nuova struttura, misurate dalle trascrizioni locali.

### Dove vanno i dati

- **Tutto gira sulla tua macchina,** tramite il tuo stesso Claude Code. Le chiamate al modello sono quelle che Claude Code fa per te; il mod non invia nulla da nessun'altra parte.
- **La stima del risparmio** legge soltanto le trascrizioni locali di Claude Code del progetto, e non fa alcuna chiamata al modello.
- **I backup, gli inventari, i rapporti, le stime e i risultati dell'esame** restano nel progetto (`AI/.kb/`).
- **Nulla viene committato o inviato con push** dalla procedura.
- **Lo stesso vale per le skill del mod** (vedi [PRIVACY.md](../PRIVACY.md)).

## Dieta dei token

### Il problema

Ogni richiesta porta gli strumenti della sessione, non solo la conversazione: le descrizioni degli strumenti integrati, una riga per ogni strumento che si può caricare a richiesta (la maggior parte degli strumenti dei server MCP), le istruzioni dei server MCP, l'elenco delle skill, gli agenti personalizzati. La cache dei prompt lo rende economico dopo la prima richiesta, non gratuito: viene letto dalla cache a ogni richiesta, scritto di nuovo ogni volta che parte una sessione o un agente o la cache scade, e ogni subagente porta la propria copia. In un dato progetto, buona parte non viene mai usata.

### Cosa abbiamo misurato per primo

Le trascrizioni locali di Claude Code registrano, accanto alla conversazione, la forma di ogni richiesta: i suoi blocchi di sistema, il suo elenco completo di strumenti e gli elenchi che allega. Così ciò che un progetto porta e ciò che usa si può misurare gratis, senza una richiesta all'API.

Nel repository che abbiamo misurato (30 sessioni interattive in dieci giorni, circa 12 900 richieste), la richiesta più recente portava:

| Cosa porta ogni richiesta | Dimensione | Mai usato in quelle sessioni |
|---|---|---|
| Gli schemi degli strumenti (21) | ~24.2k token | 4 strumenti integrati, ~3.6k token |
| L'elenco degli strumenti caricati a richiesta (366 nomi) | ~3.9k token | 15 interi server MCP, circa 110 strumenti, ~1.2k token |
| Le istruzioni dei server MCP (5) | ~2.2k token | tutte |
| L'elenco delle skill (47) | ~6.1k token | 42 di esse |
| L'elenco degli agenti personalizzati (7) | ~1.1k token | la maggior parte |

Circa 4.8k token a richiesta si potevano escludere in sicurezza (gli strumenti integrati inutilizzati e le righe dei server inutilizzati), circa 7k con le istruzioni dei server. A circa 9 000 richieste a settimana e al prezzo di lettura della cache del modello usato, sono grosso modo $9–13 a settimana, più una scrittura in cache a sessione. È un minimo: i subagenti portano gli stessi strumenti.

Le stesse trascrizioni mostrano quanto spesso un agente si è bloccato: su 142 sessioni interattive in 24 progetti sulla stessa macchina, un replay della nostra regola dei cicli ha sollevato **0.28 finestre "sembra bloccato" ogni 10 sessioni**. Delle quattro, tre erano reali (lo stesso timeout MCP quattro o cinque volte), una un caso limite. E non ha trovato quasi nessun fatto sull'ambiente che valesse la pena imparare (un programma mancante, e la forma che funziona): nemmeno uno è stato confermato in tre sessioni. Il campione è il lavoro di una persona accurata, per lo più su un modello grande; altri potrebbero vedere di più di entrambi.

Così, prima di costruire, abbiamo fissato dei numeri di decisione: il segno di ciclo avrebbe ricevuto un suono e una notifica solo sopra una finestra bloccata ogni 10 sessioni, e i fatti sull'ambiente sarebbero stati costruiti solo se si formavano in un terzo dei progetti con cinque sessioni o più. Nessuno dei due è successo: è stato costruito solo il contatore del segno di ciclo, e i fatti attendono.

### Cosa fa all'interno della cache escludere uno strumento

Abbiamo verificato con esecuzioni headless su un modello piccolo, circa $0.04 in tutto:

- **Un mod può togliere uno strumento dalla sessione** (il suo hook `tool.list`): la richiesta successiva porta 3 schemi in meno, o per un server MCP, le righe dei suoi strumenti nell'elenco a richiesta (92 nomi invece di 111). Le istruzioni dei server restano: si possono solo misurare.
- **Una conversazione in corso conserva gli strumenti che ha già dichiarato** fino alla sua prossima compattazione, e la sua cache regge. Gli strumenti che erano solo elencati escono dall'elenco al turno successivo, con una breve nota accodata alla conversazione, non una riscrittura.
- **Neanche una conversazione ripresa riscrive la sua cache.**
- **Una riga dell'elenco a richiesta costa 10–11 token** (40–45 caratteri).

Quindi gli strumenti vengono esclusi solo a una pressione, e la pagina dice che la modifica vale dalla prossima sessione o compattazione.

### Quando uno strumento viene proposto

Uno strumento viene proposto solo quando, dal suo ultimo uso, almeno 10 sessioni interattive in almeno 14 giorni ne sono rimaste senza; uno strumento raro e costoso da rimpiangere chiede il triplo. La superficie di lavoro, gli strumenti della persona e il web non vengono mai proposti.

**Una lezione dalla costruzione:** la misurazione tiene le 30 sessioni più recenti, e un progetto intenso riempie 30 sessioni in circa una settimana (dieci giorni nel nostro repository, otto in un altro). Così i "14 giorni" non potevano mai essere raggiunti, e non sarebbe mai stato proposto nulla. L'intera cronologia è troppo grande per essere riletta di continuo (da diverse centinaia di megabyte a qualche gigabyte di trascrizioni per progetto). La correzione tiene invece un piccolo registro: ogni sessione letta, per il suo giorno, e l'ultimo giorno d'uso di ogni strumento, per 60 giorni. Si riempie con la stessa lettura incrementale, e permette alle prove di coprire più giorni della finestra. In una nuova installazione, la prima proposta arriva quando si sono accumulate due settimane di cronologia.

**Cosa abbiamo visto dal vivo:**

- La misurazione ha letto 362 MB di trascrizioni in circa due secondi; la lettura successiva, senza nulla di nuovo, è stata istantanea.
- Uno strumento escluso è sparito dall'elenco degli strumenti di una nuova sessione: il log del motore diceva `6 removed`, e il conteggio degli strumenti MCP della suddivisione del contesto è calato dei cinque strumenti del server escluso.
- Un interruttore agisce subito: con strumenti esclusi, l'avvio o il ricaricamento di un mod chiede di nuovo al motore gli strumenti della sessione; il conteggio è andato avanti e indietro tra i due numeri mentre si girava l'interruttore.
- Due comportamenti del motore hanno dato forma al codice: il motore chiede l'elenco degli strumenti al massimo una volta a turno, perciò uno strumento ripristinato subito dopo essere stato escluso torna solo al turno successivo; e la lettura che un mod fa dell'elenco degli strumenti salta l'hook del mod stesso, perciò la misurazione lascia fuori ciò che è stato escluso dal proprio registro.

### Prove delle regole per la base di conoscenza

L'apprendimento della base di conoscenza può ora dare a una regola su un comando o sull'ambiente un rilevatore: pattern sui comandi di shell e sul loro output per quando la regola conta, quando ha retto e quando no. Lo script dell'apprendimento accetta un rilevatore solo dove ha retto in almeno due sessioni del progetto, e la verifica conta ciascuno nelle 30 sessioni interattive più recenti (vedi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.it.md#prove-delle-regole)).

Una validazione a pagamento su un piccolo progetto con una trappola ($0.76 in tutto, novembre 2026): due sessioni su un modello piccolo hanno eseguito i test con un comando che lì fallisce, e hanno trovato la forma che funziona; l'apprendimento, su un modello grande, ha scritto la voce con le sue prove e un rilevatore, e lo script lo ha accettato su quattro sessioni. La prima formulazione della skill rendeva il pattern "contradicted" del rilevatore proprio l'errore che aveva insegnato la regola, che la conferma; la formulazione è stata corretta, e una riesecuzione ha dato un rilevatore corretto. Quando le sessioni non hanno incontrato alcuna trappola, l'apprendimento non ha scritto nulla, come dice la sua soglia.

### Cosa non fa

Non chiama alcun modello, non cambia nulla senza una pressione, non tocca mai gli strumenti di una conversazione in corso, non scrive alcun file per essi e non ferma mai un agente. Ciò che legge e conserva è in [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Compattazione a una soglia

### Il problema

Ogni richiesta legge l'intera conversazione dalla cache dei prompt. Per token è economico, ma si paga di nuovo a ogni richiesta, così una conversazione lunga costa di più a ogni turno. Una compattazione sostituisce la conversazione con un riassunto, e ogni richiesta successiva porta meno. Claude Code compatta da solo soltanto vicino al limite della finestra (al 93–97% nelle nostre trascrizioni) o dopo circa un'ora di inattività. Su una finestra da 1M una conversazione può portare diverse centinaia di migliaia di token molto prima.

Anche una compattazione ha il suo prezzo: una chiamata di riassunto, una nuova base scritta nella cache, un'attesa (83 secondi di mediana), e dettagli che vanno persi, così Claude potrebbe rileggere dei file. La domanda era se compattare prima convenga, e da quale punto.

### Cosa abbiamo misurato per primo

Le trascrizioni locali di Claude Code registrano l'uso di ogni richiesta, e ogni compattazione con i token prima e dopo. Così la regola si poteva rigiocare gratis, prima di costruire qualsiasi cosa:

- **Il replay:** ogni conversazione principale, richiesta per richiesta, con la regola verificata alla fine di ogni turno. Le compattazioni proprie di Claude Code restano dove erano, come veri azzeramenti.
- **Il prezzo di una compattazione inserita:** la lettura del contesto al prezzo di lettura della cache, un riassunto grande quanto la mediana delle compattazioni reali (25k token) al prezzo di output, e la scrittura della nuova base nella cache.
- **La base**, ciò che una richiesta porta subito dopo una compattazione (per lo più gli strumenti e le istruzioni): la mediana delle basi viste dopo le compattazioni reali, almeno la richiesta più piccola della sessione più il riassunto. È la scelta prudente; contare solo quest'ultimo valore ha cambiato il risultato di meno di un punto percentuale.
- **Il risparmio:** ogni richiesta successiva non paga i token che la compattazione ha tolto, al prezzo a cui li ha effettivamente pagati (lettura della cache, scrittura della cache o input), e lo stesso vale per le chiamate dell'advisor, fino al loro stesso input.

**Il repository che abbiamo misurato** (60 giorni: 29 conversazioni principali, 6 362 richieste, $961 a prezzi API con l'advisor; 26 compattazioni reali):

| Soglia | Nuove compattazioni | Il loro prezzo | Risparmio (richieste + advisor) | **Netto** | Quota del costo | Attesa aggiunta |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Tutti i progetti sulla stessa macchina** (131 conversazioni principali, 80 delle quali su una finestra da 1M, 78 778 richieste, $11 811 a prezzi API; 252 compattazioni reali, 231 delle quali di Claude Code stesso), con una guardia di 200k token:

| Soglia | Nuove compattazioni | **Netto** | Quota del costo | Attesa aggiunta |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Abbiamo fissato il numero di decisione prima del replay: la funzione sarebbe stata costruita solo se una soglia tra il 30% e il 60% avesse fatto risparmiare più del 10% del costo delle conversazioni principali. Tutte l'hanno fatto. Sotto il 40% il risparmio cresce appena, mentre le compattazioni e l'attesa sì; il 50% resta il valore predefinito.

**Cosa il replay non vede:** i file riletti dopo una compattazione, i dettagli persi e la qualità delle risposte. Né le attese per i subagenti al lavoro, che abbassano soltanto il numero di compattazioni. Quindi le cifre sono un limite superiore per i soldi, e non dicono nulla sulla qualità. Per questo il pannello è uscito dapprima con un suggerimento per impostazione predefinita (0.2.0); dalla 0.2.1 compatta da sé per impostazione predefinita, e un interruttore riporta il suggerimento.

### La regola

- **La soglia:** una quota della finestra di contesto, 50% per impostazione predefinita, dal 20% al 90% a passi di 5, o disattivata.
- **La guardia:** il contesto deve anche essere cresciuto di 200k token sopra l'ultima base. Nel replay la base era di 67–139k token, il 7–14% di una finestra da 1M, ma il 35–70% di una da 200k, così senza la guardia una soglia bassa compatterebbe una finestra da 200k dopo ogni turno. Con essa, una finestra da 200k non si qualifica quasi mai, e lì basta la compattazione di Claude Code. Su una finestra da 1M la guardia conta di rado sopra il 30%.
- **Mai sopra il 90%:** lì viene prima la compattazione di Claude Code.
- **Solo a fine turno, a misurazione avvenuta:** non mentre lavora un subagente o un'esecuzione di workflow (il suo risultato arriverebbe in una conversazione già riassunta), non mentre una compattazione attende o è in corso, e non entro 10 minuti dall'ultima.
- **Per impostazione predefinita da solo (dalla 0.2.1):** il mod esegue da sé `/compact`, senza suono né avviso. Con l'interruttore automatico disattivato, un suggerimento: il `▾` dell'intestazione pulsa, la pagina del contesto dice quanto fa risparmiare a una richiesta compattare ora (i token sopra la base al prezzo di lettura della cache), e un suono e un avviso arrivano una volta per ciclo.
- **Due profili:** le opzioni globali, o quelle proprie della sessione, che valgono per impostazione predefinita dalla 0.2.1. Una sessione tiene una copia di entrambi al suo avvio, così una modifica fatta in un'altra sessione raggiunge solo le nuove sessioni, e un `/resume` prosegue con ciò che la sessione aveva.

### Cosa ha mostrato la verifica dal vivo

Una verifica dal vivo su una finestra da 1M è costata circa $4.70 in tutto, per lo più per riempire il contesto:

- **Una sessione nuova** è partita a 77.8k token (8%), quindi la sua base era 77.8k, e nessun suggerimento poteva arrivare sotto il 28% circa (base + 200k), qualunque fosse la soglia.
- **Riempire il contesto** leggendo tre grandi file sorgente lo ha portato a 452k token per $3.42. Avevamo stimato circa 220k token e $2–2.50: il lettore di file numera ogni riga, e il testo dei file di traduzione è denso di token, così la lettura è arrivata a 374k.
- **Il suggerimento** è arrivato alla fine del turno successivo, al 45% con una soglia del 40%: un avviso che compattare faceva risparmiare circa $0.07 a richiesta (374k token sopra la base a $0.20 al milione), il suono, il `▾` che pulsa, e la riga gialla nella pagina. Il turno dopo non ha ripetuto né l'avviso né il suono.
- **La compattazione automatica** è partita alla fine del turno successivo, una volta attivato l'interruttore: da 452 567 token a 17 005 in 48 secondi, per circa $0.41. La richiesta successiva ha misurato la nuova base, 78.1k.

Quattro cose che ci ha insegnato, ognuna corretta prima del rilascio:

- **Il mod decide solo a fine turno**, dove arriva una misurazione fresca e Claude è inattivo. Attivare la modalità automatica non faceva nulla finché la risposta successiva non finiva, e sembrava un guasto. La riga `Prossima` della pagina ora dice cosa arriva una volta che il contesto ha superato il punto (`a fine turno: compattazione`, `a fine turno: suggerimento`, o `raggiunto` una volta arrivato il suggerimento), non solo dove si trova il punto.
- **Tra una compattazione e la richiesta successiva** non c'è ancora una base. La pagina diceva `ancora nessuna`, che sembrava un errore; ora dice `misurata alla prossima richiesta`.
- **Il `~` del contesto** (una stima finché una richiesta non lo misura) si era perso quando la riga del contesto è passata alla pagina, così la pagina mostrava la stima come una misurazione; è tornato.
- **Il suono del suggerimento** seguiva l'opzione globale invece del profilo in vigore, così il profilo proprio di una sessione non poteva silenziarlo; ora segue il profilo, come già faceva l'avviso.

### Cosa non fa

Non legge alcun file e non fa chiamate di rete. Senza l'interruttore automatico non esegue nulla: la compattazione la confermi tu. Con esso, esegue `/compact` come se digitato, solo a fine turno, e mai mentre lavora un agente.

## Suggerimenti di delega: modello ed effort per i sotto-compiti

> **Ricerca, conclusa.** Non è stato costruito nulla. Tre passi del piano qui sotto sono stati eseguiti: il test del veicolo ([Cosa ha mostrato il test del veicolo](#cosa-ha-mostrato-il-test-del-veicolo)), la scala di modello ed effort ([Cosa ha mostrato la scala](#cosa-ha-mostrato-la-scala)) e il test A/B su attività realistiche ([Cosa ha mostrato il test A/B](#cosa-ha-mostrato-il-test-ab)). Il test A/B non ha trovato alcun risparmio, perciò l'ultimo passo non viene eseguito.

### L'idea

Quando una richiesta si può dividere, il modello potrebbe affidare parti di essa a dei subagenti, e dare a ciascuna parte un modello e un livello di effort adatti. Una ricerca tra file o in un database non ha bisogno del modello più capace al suo effort massimo.

Il suggerimento arriverebbe al modello in uno di tre modi (vedi sotto):
- con la richiesta, come una breve nota che il mod aggiunge;
- nelle istruzioni del progetto;
- oppure il mod lo applica da sé, in base al tipo di agente.

È l'opposto snello di una modalità "tutto in parallelo":
- vale solo quando dividere ha senso;
- usa pochi agenti;
- ogni agente riceve l'impostazione più economica che faccia comunque bene la sua parte.

### Dove vanno i soldi

Le cifre vengono dai log locali di Claude Code di questo repository, ai prezzi API, prima di qualsiasi modifica:
- **Circa l'80% del costo era la conversazione principale,** e circa il 20% i subagenti.
- **Più della metà di tutto il costo era rileggere il contesto dalla cache dei prompt.** Scrivere nella cache era circa un quarto. Tutto l'output, ragionamento compreso, era circa un quinto.
- **Il ragionamento dei subagenti era circa il 4% del costo.**
- **Il modello non ha mai scelto da sé un modello o un effort per un subagente.** Ogni subagente ha ereditato il modello principale e l'effort della sessione.

Cosa significa per i possibili guadagni:
- **Abbassare l'effort dei subagenti ha da solo un tetto piccolo.** Ne ha uno maggiore solo se riduce anche turni e letture, e questo non lo sappiamo ancora.
- **Un modello più economico per i subagenti di ricerca ha un tetto maggiore.** I token di un modello piccolo costano una frazione di quelli di uno grande.
- **La delega che tiene piccolo il contesto principale punta al blocco più grande,** ma è un'ipotesi, non un risultato. Anche delegare costa: ogni subagente parte a freddo, con il prompt di sistema e le istruzioni del progetto.

### Tre modi di portare il suggerimento

1. **Una riga nel file di istruzioni del progetto.**
   - Le istruzioni degli strumenti di Claude Code lasciano che il modello imposti l'effort di un subagente solo quando lo chiedono l'utente, le istruzioni del progetto o una skill, perciò è una fonte accettata.
   - Anche altri strumenti che leggono `AGENTS.md` la vedono.
2. **Una breve nota che il mod allega a un prompt digitato da una persona.** Non viene mai allegata ai messaggi del motore stesso, e resta nella conversazione, perciò si misura anche il suo costo.
3. **Instradamento da parte del mod stesso, per tipo di agente, senza prompt:** per esempio, gli agenti di ricerca su un modello più piccolo. Non dipende dal giudizio del modello.

Un workflow parte solo quando l'utente ne chiede uno con parole sue. Un suggerimento può al massimo far sì che il modello ne offra uno.

### Cosa misureremo

**Ipotesi:**
- Le attività di ricerca su un modello più piccolo o a un effort più basso ricevono risposte altrettanto corrette, a un costo totale molto più basso.
- I tre veicoli differiscono per quanto spesso il modello imposta un modello o un effort dove dovrebbe, e li lascia dove non dovrebbe.
- Con il suggerimento, il modello delega le attività adatte alla divisione e non le altre, senza aumentare il costo totale.
- La delega fa crescere più lentamente il contesto principale.
- La qualità non cala.

**Passi:**
1. **Un test del veicolo** (fatto, vedi sotto): il modello imposta un modello o un effort, con ciascun veicolo? Questo passo non richiede valutazione.
   - Confronta anche un suggerimento a ogni prompt con un suggerimento una volta a sessione.
   - Verifica se un permesso dato in anticipo nel pannello basta ad avviare un workflow.
2. **L'effetto della compattazione** (abbandonato dopo il passo 1): il modello segue ancora un suggerimento dopo che la conversazione è stata compattata? Se no, il mod potrebbe ripetere il suggerimento dopo una compattazione.
3. **Una scala di modello ed effort** (fatta, vedi sotto):
   - diversi modelli e livelli di effort contro una base di riferimento su attività di ricerca;
   - l'effort della conversazione principale su attività semplici.
4. **Un test A/B su attività realistiche** (fatto, vedi sotto): adatte alla divisione e non, con e senza il suggerimento.
5. **Lavoro reale** con l'opzione attiva (abbandonato dopo il passo 4: non c'è alcuna opzione).

**Regole per ogni passo:**
- Conta il costo totale per attività (turni e letture compresi), non i soli token di ragionamento.
- La correttezza è valutata alla cieca, e ogni caso gira due volte.
- Ogni passo ha una regola di stop, e il suo budget è approvato prima dell'esecuzione.
- I test girano in una copia sandbox senza remoto e senza server MCP.

Nulla viene rilasciato se le misurazioni non mostrano un guadagno senza perdita di qualità. Se viene rilasciato, è un'opzione, disattivata per impostazione predefinita. Una vista del costo per modello non ne fa parte.

### Cosa ha mostrato il test del veicolo

**Come è stato eseguito.**
- In una copia di questo repository senza remoto e senza server MCP, tramite la riga di comando di Claude Code (`claude -p`), sul modello più grande alla sua impostazione di effort high, con strumenti di sola lettura.
- Il suggerimento era un breve paragrafo: dividere tra subagenti le ricerche indipendenti su più file; ricerca e lettura semplici sul modello piccolo a effort low; giudicare o modificare codice sul modello intermedio a effort medium; il modello grande per il ragionamento difficile; fare da sé un'attività che non si divide.
- Quattro configurazioni:
  - nessun suggerimento;
  - il suggerimento come riga nel file di istruzioni del progetto;
  - il suggerimento allegato a ogni prompt digitato da una persona;
  - il suggerimento allegato una volta a sessione.
- Due tipi di attività:
  - piccole, in sessioni da sei prompt: tre ricerche tra file, tre domande su un solo file;
  - tre grandi attività che si dividono bene per file, ciascuna in una sessione a sé, con e senza il suggerimento, due volte. Erano: elencare ogni funzione esportata nella cartella dei sorgenti, mappare cosa copre ogni file di test e controllare 21 file di traduzione per chiavi mancanti.
- Un permesso dato in anticipo per avviare un workflow è stato provato sull'attività di traduzione.
- **34 chiamate, $12.73 ai prezzi API.**

| Configurazione | Chiamate | Chiamate che hanno delegato | Subagenti | Modello ed effort impostati | Costo |
|---|---|---|---|---|---|
| attività piccole, tutte e quattro le configurazioni | 20 | 0 | 0 | – | $4.00 |
| attività grandi, nessun suggerimento | 6 | 0 | 0 | – | $3.39 |
| attività grandi, suggerimento a ogni prompt | 6 | 2 | 9 | 9 su 9 | $3.15 |
| attività di traduzione, workflow permesso in anticipo | 2 | 2 | 2 | 2 su 2 | $2.20 |

**Cosa abbiamo trovato.**
- **Quando il modello ha delegato, ha sempre seguito il suggerimento.** Tutti gli 11 subagenti sono stati avviati con il modello piccolo e effort low, come diceva il suggerimento. Nei log precedenti, nemmeno una delle 346 chiamate di subagente impostava un modello o un effort.
- **Ha delegato di rado.**
  - Sulle attività piccole non l'ha mai fatto. È una scelta giusta: poche ricerche bastavano a rispondere.
  - Sulle attività grandi ha delegato 2 volte su 6, e non sulla stessa attività: la prima esecuzione ha diviso l'elenco delle funzioni, la seconda il controllo delle traduzioni.
- **Delegare è costato di più qui, non di meno.** Le due chiamate delegate sono costate il 4% e il 22% in più della stessa attività senza il suggerimento (la media di due esecuzioni), e sono state più lente.
  - Un agente di ricerca integrato gira già sul modello piccolo, perciò impostarlo non ha cambiato nulla.
  - Ogni subagente parte a freddo, e questo è costato più di quanto il contesto principale più piccolo ha fatto risparmiare.
- **L'effetto del suggerimento sul costo era entro il rumore.**
  - La prima esecuzione delle attività grandi è stata il 27% più economica con il suggerimento, e la ripetizione il 17% più cara; insieme, il 7% più economiche.
  - La stessa configurazione variava del 25–40% tra due esecuzioni.
- **Un workflow permesso in anticipo non è mai stato avviato.** Il modello ha avviato invece un solo subagente. Perciò il predefinito resta un'offerta: il modello può suggerire un workflow, e la persona lo avvia.
- **Le risposte coincidevano** in ogni coppia. In questo passo la correttezza non è stata valutata.

**Cosa significa.**
- Un suggerimento porta davvero un modello e un effort ai subagenti, cosa che prima non faceva nulla.
- Su attività che stanno in un prompt, non ha abbassato il costo. Un contesto principale più piccolo può ripagare solo in una sessione lunga.
- È la domanda per il test A/B su attività realistiche (passo 4). Il passo della compattazione (passo 2) è stato abbandonato: con una delega così rara, un suggerimento che svanisce non si poteva misurare.

**Errori.**
- **Il conteggio dei costi.** Il nostro esecutore di test all'inizio contava il costo di ogni chiamata ripresa così com'era riportato. Quella cifra è il totale progressivo della sessione, perciò il budget sembrava speso a $4 e l'esecutore si è fermato presto. Una configurazione ha eseguito solo due dei suoi sei piccoli prompt. Corretto: ora ogni chiamata conta la differenza.
- **Una conclusione affrettata.** Abbiamo letto il 27% della prima esecuzione come una tendenza; la ripetizione ha mostrato che era rumore.

### Cosa ha mostrato la scala

**Come è stata eseguita.**
- Nella stessa copia sandbox, ogni domanda in una nuova sessione headless con strumenti di sola lettura, su un dato modello ed effort (`--model`, `--effort`). I modelli: Claude Haiku 5.5 (piccolo), Sonnet 5.5 (intermedio) e Opus 5.5 (grande).
- 20 domande di ricerca su questo repository (dove sta una funzione, quanto vale un valore, cosa contiene un elenco), ciascuna con una chiave di risposta verificata sul codice.
- 10 semplici attività della conversazione principale (il valore di una funzione per un input, il riassunto di un file, una piccola espressione regolare o funzione).
- Ogni domanda due volte a ogni impostazione; le risposte valutate alla cieca, tutte quelle di una domanda mescolate insieme.
- **360 esecuzioni e 32 valutazioni, circa $12.40.**

| Domande di ricerca | Punteggio | Costo a esecuzione | Tempo |
|---|---|---|---|
| Modello piccolo, effort low | 0.90 | $0.002 | 6 s |
| **Modello piccolo, effort medium** | **0.95** | **$0.002** | 6 s |
| Modello intermedio, effort low | 0.95 | $0.024 | 6 s |
| Modello intermedio, effort medium | 0.95 | $0.015 | 6 s |
| Modello grande, effort low | 1.00 | $0.051 | 8 s |
| Modello grande, effort medium | 1.00 | $0.043 | 10 s |
| Modello grande, effort extra-high (la base di riferimento) | 1.00 | $0.053 | 12 s |

Sulle semplici attività della conversazione principale, il modello grande ha ottenuto 1.00 a effort low, medium e high, e 0.95 a extra-high, dove ha fatto un vero errore. Medium è stato il più economico, il 27% sotto extra-high.

**Cosa abbiamo trovato.**
- **La nostra soglia è l'impostazione più economica entro 0.05 dalla base di riferimento.** Per la ricerca è il modello piccolo a effort medium: il 97% più economico e due volte più veloce.
- **Quando il modello piccolo sbagliava, sbagliava con sicurezza.** A una domanda indiretta (dove il pannello esegue un comando come se fosse digitato), ha risposto due volte che non lo fa mai. Gli errori del modello intermedio erano lacune, non sbagli: una funzione mancante, un conteggio errato. Dove un errore sicuro costa molto, il modello intermedio è la scelta più sicura, comunque il 55–73% più economico.
- **L'effort non ha fatto differenza per il modello grande sulla ricerca.** Low e medium erano accurati come extra-high, con meno turni e meno tempo. Le differenze di costo tra loro (4–18%) sono entro il rumore: l'impostazione che gira per prima paga la scrittura della cache dei prompt.
- **Sulle semplici attività della conversazione principale, l'effort extra-high non ha aiutato.**

**Cosa significa.** Un modello più economico per i subagenti di ricerca, e un effort più basso, hanno mantenuto la qualità su queste domande. È la ragione del passo successivo, il test A/B su attività realistiche. Se regge anche quello, l'opzione di instradamento del mod partirebbe da queste impostazioni. Sarebbe disattivata per impostazione predefinita, come tutto qui. Il test A/B non ha trovato alcun risparmio: il modello non ha quasi mai delegato ([Cosa ha mostrato il test A/B](#cosa-ha-mostrato-il-test-ab)).

**Errori.**
- **Due chiavi di risposta erano troppo rigide.** Punivano le risposte più accurate: una nominava una seconda funzione che giustamente partecipa alla decisione, l'altra elencava anche un valore predefinito tenuto nel codice. Nella prima valutazione questo ha messo la base di riferimento a 0.93, sotto il modello intermedio. Abbiamo ricontrollato entrambe le chiavi sul codice, le abbiamo corrette (le vecchie sono conservate) e abbiamo rivalutato quelle due domande per circa $0.20. Una chiave non dovrebbe escludere un'altra risposta corretta; "sbagliato se" dovrebbe nominare solo un vero errore.

**Limiti.** Un solo piccolo repository, domande brevi, due esecuzioni per impostazione. Il costo di avviare un subagente non è in questi numeri; l'ha misurato il test del veicolo.

### Cosa ha mostrato il test A/B

**Come è stato eseguito.**
- Ogni sessione in una nuova copia di questo repository con la sua base di conoscenza, senza remoto e senza server MCP, tramite `claude -p`, sul modello grande a effort extra-high: l'impostazione che questo lavoro vuole rendere più economica. Gli strumenti: lettura, scrittura, la shell per i test, e i subagenti; nessun workflow.
- Tre varianti:
  - **nessun suggerimento e nessun instradamento** (la base di riferimento);
  - **il suggerimento a ogni prompt digitato da una persona,** con le impostazioni della scala: ricerca e lettura sul modello piccolo a effort medium; giudicare o leggere codice, dove un errore sicuro costa molto, sul modello intermedio a effort medium; un'attività che non si divide, svolta nella conversazione principale;
  - **instradamento da parte del mod, senza suggerimento:** se il modello avvia un subagente di sua iniziativa, un mod di test ne imposta modello ed effort in base al tipo (agenti di ricerca: il modello piccolo, agenti generici: il modello intermedio, entrambi a effort medium); gli altri agenti ereditano.
- 10 attività, ciascuna una sessione di due o tre prompt, modellate sulle richieste reali di questo repository:
  - 5 che si dividono bene, revisioni trasversali al codice: dove il mod esegue un comando o un processo e cosa succede quando uno fallisce; le regole delle 24 lingue; cosa scrivono gli strumenti della base di conoscenza; cosa coprono i test; i colori e l'animazione. Le loro risposte sono state valutate alla cieca rispetto a chiavi di risposta.
  - 5 che cambiano una sola cosa: spostare una sezione del README, cambiare un'etichetta inglese, l'intervallo del ticker, aggiungere un test, cambiare un'etichetta ungherese. Dopo ogni sessione uno script ha verificato la modifica, il type check e tutti i test.
- Ogni attività due volte in ogni variante: **60 sessioni.** Le varianti si sono alternate, perciò la cache dei prompt non ne ha favorita nessuna. Tutte e sei le risposte a una domanda sono state valutate insieme, mescolate ed etichettate con una lettera: 17 domande avevano una chiave.
- **$44.88 per le sessioni e circa $2.67 per la valutazione, circa $47.60 in tutto,** sotto un tetto rigido di $80.

| Variante | Costo | Per sessione | Rispetto alla base di riferimento | Attività più economiche | Punteggio | Subagenti | Contesto principale al picco |
|---|---|---|---|---|---|---|---|
| Nessun suggerimento, nessun instradamento | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Suggerimento a ogni prompt | $15.14 | $0.76 | 4% più cara | 5 su 10 | 0.97 | 1 | 59k |
| Instradamento da parte del mod | $15.20 | $0.76 | 5% più cara | 4 su 10 | 0.97 | 0 | 59k |

Il punteggio conta insieme le valutazioni alla cieca e i controlli automatici; 1.00 significa tutto giusto.

**Cosa abbiamo trovato.**
- **Il modello ha delegato una volta in 60 sessioni.** Con il suggerimento, al terzo prompt della revisione di colori e animazione, ha avviato un subagente sul modello intermedio a effort medium, come diceva il suggerimento, per $0.18. Senza il suggerimento non ha mai delegato, perciò l'instradamento non ha avuto nulla da instradare.
- **Nessuna variante è stata più economica.** Entrambe sono costate il 4–5% in più della base di riferimento, e ciascuna è stata più economica solo in 4 o 5 delle 10 attività. Attività per attività la differenza è andata dal 23% più economica al 33% più cara, in entrambe le direzioni in entrambe le varianti. È lo scarto tra due esecuzioni che aveva visto il test del veicolo (25–40%), non un effetto della variante.
- **La qualità ha retto.** Ogni controllo automatico è passato in tutte le 60 sessioni. Le valutazioni alla cieca differivano di una o due risposte incomplete tra le varianti, il che rientra nell'incoerenza del valutatore stesso (vedi Errori).
- **Il contesto principale è rimasto piccolo,** 58–59k token al suo picco in ogni variante. Se delegare tenga più piccolo il contesto di una sessione lunga non si è potuto vedere: non ci sono stati né un contesto grande né deleghe.

**Cosa significa.**
- Secondo la nostra regola di stop (almeno il 10% più economico in totale e in almeno 6 delle 10 attività, il punteggio al massimo 0.05 più basso, nessun controllo automatico rotto), né il suggerimento né l'instradamento vincono. **Non viene costruito nulla,** e il passo 5, il lavoro reale con l'opzione attiva, non viene eseguito: non c'è alcuna opzione da attivare.
- Su questo tipo di lavoro il modello grande ha scelto di fare il lavoro nel proprio contesto, e le risposte mostrano che ha fatto bene. Un risparmio tramite la delega richiede la delega, e un breve suggerimento non l'ha prodotta.
- Il risultato della scala vale per chi delega di proposito: i subagenti di ricerca sul modello piccolo a effort medium hanno risposto quasi altrettanto bene a una frazione del costo.

**Errori.**
- **Il formato del valutatore.** Quattro delle 17 chiamate di valutazione non hanno dato un voto utilizzabile: il valutatore ha risposto in testo semplice invece che nella struttura richiesta, e ha etichettato le risposte "Answer A" invece di "A". Il nostro esecutore non leggeva né l'uno né l'altro, perciò il primo rapporto si basava su 13 domande. L'esecutore ora accetta entrambi, e abbiamo rivalutato le quattro; le chiamate sprecate sono costate circa $1.
- **La coerenza del valutatore.** Due risposte alla stessa domanda, una dalla base di riferimento e una con il suggerimento, hanno fatto lo stesso scivolone: dicevano che nulla scrive `.gitignore`, mentre la configurazione iniziale vi aggiunge una riga. La valutazione finale ne ha segnata una come incompleta e ha promosso l'altra; un tentativo precedente, che abbiamo scartato, ne aveva bocciata una. Una differenza di una o due risposte tra le varianti rientra in questo rumore.
- **La ripartizione tra la conversazione principale e i subagenti.** Un'esecuzione di prova ha mostrato che un subagente che lavora in primo piano non sempre scrive i propri messaggi nel log della sessione, perciò il log da solo può sottostimare i subagenti. Il totale era giusto. L'esecutore ora conserva anche il costo per modello che Claude Code riporta alla fine.

**Limiti.** Un solo repository, dieci attività, due esecuzioni ciascuna, un solo modello a un solo effort. Sessioni di due o tre prompt non sono lunghe; una sessione lunga, o attività più grandi, potrebbero delegare più spesso (nel test del veicolo, le attività grandi hanno delegato 2 volte su 6). Il suggerimento accompagnava ogni prompt; un suggerimento una volta a sessione non è stato provato, dato che questo ha già portato quasi nessuna delega.
