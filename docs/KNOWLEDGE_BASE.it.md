# Base di conoscenza

> **Novità della 0.2.0.** Quattro skill e una pagina del pannello configurano, verificano, fanno crescere e ottimizzano le istruzioni che Claude Code carica in ogni sessione di un progetto. Partono solo quando le avvii tu, o quando attivi una delle due opzioni che sono disattivate per impostazione predefinita. Le parti non ancora realizzate sono elencate in [Cosa non c'è ancora](#cosa-non-cè-ancora).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Video: la base di conoscenza, 1 minuto e 19 secondi"></a><br>Un video di 1:19, con narrazione in inglese.</p>

Claude Code carica in ogni sessione il file di istruzioni di un progetto. È `CLAUDE.md`, insieme a ogni file che importa. Ogni subagente generico e ogni agente di workflow lo carica di nuovo. Un file così tende a crescere finché la maggior parte riguarda attività diverse da quella in corso.

Una base di conoscenza lo tiene piccolo. Ha due parti:
- un **nucleo** di cui ogni attività ha bisogno;
- dei **file tematici** che un'attività legge solo quando le servono.

Il nucleo contiene una **mappa**, che nomina le attività che devono leggere ciascun file tematico.

Il metodo che c'è dietro, le misurazioni e i loro costi sono in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.it.md#ottimizzazione-della-base-di-conoscenza).

## Indice

- [La struttura](#la-struttura)
- [Perché tenere piccolo il nucleo](#perché-tenere-piccolo-il-nucleo)
- [Primi passi](#primi-passi)
- [Le skill](#le-skill)
  - [forge-kb-init: configurarla](#forge-kb-init-configurarla)
  - [forge-kb-check: è in forma?](#forge-kb-check-è-in-forma)
  - [forge-kb-learn: farla crescere](#forge-kb-learn-farla-crescere)
  - [forge-kb-optimize: dividerla dove conviene, riordinarla](#forge-kb-optimize-dividerla-dove-conviene-riordinarla)
- [Prove delle regole](#prove-delle-regole)
- [Le due impostazioni della policy](#le-due-impostazioni-della-policy)
- [La pagina del pannello](#la-pagina-del-pannello)
- [Sicurezza](#sicurezza)
- [Requisiti](#requisiti)
- [Costo e dati](#costo-e-dati)
- [Cosa non c'è ancora](#cosa-non-cè-ancora)

## La struttura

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

- **Il nucleo è `AGENTS.md`**, e `CLAUDE.md` si limita a importarlo, perché anche altri strumenti di codifica leggono `AGENTS.md`.
- **La mappa è ciò che fa funzionare tutto.** Ogni riga nomina un file tematico e le attività che devono leggerlo per prime, per esempio "toccare il flusso di pagamento, o un rimborso". Nomina le attività e l'argomento, non solo i file: nei nostri test, un trigger che nominava solo file non scattava per un'attività che riguardava il suo argomento.
- **"Always"** contiene poche regole di una riga che ogni attività deve rispettare, ciascuna con un rimando al file con i dettagli. Una regola costosa da infrangere e trasversale agli argomenti sta qui. Una riga così ha funzionato anche quando il file tematico non è stato aperto.
- **Condividila.** Fai il commit di `CLAUDE.md`, `AGENTS.md` e `AI/`, così chiunque lavori sul progetto riceve le stesse istruzioni. Solo `AI/.kb/` resta fuori dal controllo di versione. È ciò che imposta Init, salvo diversa richiesta.

## Perché tenere piccolo il nucleo

- **Ogni riga del nucleo si paga più e più volte.**
  - Quando parte una sessione o un agente, o la cache dei prompt è scaduta, il nucleo viene scritto nella cache. Claude Code usa la durata di cache di un'ora, e scriverci costa il doppio del prezzo di input.
  - A ogni altra richiesta, il nucleo viene letto dalla cache a una piccola frazione del prezzo di input.
- **Il guadagno è maggiore dove molti contesti partono a freddo:** subagenti, agenti di workflow, esecuzioni headless, una cache scaduta. In una conversazione lunga il nucleo viene letto dalla cache, che costa poco, quindi il risparmio lì è piccolo. Ogni sessione guadagna comunque spazio nel suo contesto.
- **Anche leggere i file tematici costa.** Un file tematico che un'attività legge resta nel suo contesto, e la lettura può richiedere turni in più. Una divisione conviene solo quando i trigger sono precisi. Se ogni attività legge ogni file tematico, non si risparmia nulla.
- **Nessuna promessa.**
  - Non promettiamo risposte migliori.
  - Con un abbonamento, non possiamo dire di quanto più lentamente si consumino i limiti d'uso.

## Primi passi

1. **Installa il mod** (vedi il [README](README.it.md#installazione)). Le skill arrivano con esso.
2. **Apri la pagina.** Nella cartella del progetto, apri il pannello e premi `t` (la pagina delle ottimizzazioni). Finché la base di conoscenza non è configurata, la sua riga dice `non configurata · ← inizia qui ▸`. Premila.
   - Oppure digita `/forge-agent-tree:forge-kb-init`: Claude Code elenca le skill sotto il nome del plugin.
3. **Segui il blocco `Primi passi`.** Numera i passi e segna quello da fare: il passo pulsa, e un richiamo accanto lo dice (`← inizia qui`). Verifica, Impara e Ottimizza si aprono quando Init ha scritto la struttura: un nucleo con una policy. Vale anche un nucleo senza la regola di apprendimento; la pagina allora dice che Claude impara solo su richiesta.
4. **Premi `► Init`.**
   - Esamina il progetto e pone qualche domanda in un solo messaggio. Ogni domanda si può saltare, e "i valori predefiniti" è anch'essa una risposta.
   - Poi propone i file: il loro albero, lo scopo e il trigger di ciascuno, e una bozza del nucleo. Per ora non scrive nulla.
5. **Approvala.** Leggi la proposta, poi premi `► scrivi` (pulsa, `← quando Claude ha proposto`), oppure esegui di nuovo la skill con `write`.
   - `► scrivi` compare appena finisce il turno di Init, anche dopo le sue domande: la pagina non sa distinguere le domande da una proposta. Premilo quando Claude ha proposto i file.
   - Se un `write` non ha scritto nulla, `► scrivi` torna una volta, nel caso in cui Claude abbia invece proposto. Un secondo `write` che non scrive nulla significa che non c'era nulla da scrivere, e non torna più.
   - Perché una seconda pressione: i permessi di una skill durano solo per il turno in cui è stata avviata.
   - Funziona anche un semplice "sì", ma allora Claude Code ti chiede il permesso prima di ogni scrittura.
6. **Da quel momento** la pagina si mostra per intero:
   - `► rapida` pulsa, con `← poi: un primo verdetto`, fino alla prima verifica. Verifica la base di conoscenza e dà un verdetto;
   - l'apprendimento la tiene aggiornata (vedi [sotto](#forge-kb-learn-farla-crescere)).

## Le skill

Ogni skill gira come un normale turno della tua sessione, sul suo modello, come se l'avessi digitata tu. I pulsanti del pannello la digitano per te. Mentre Claude è occupato, Claude Code mette in coda l'esecuzione fino alla fine del turno.

### forge-kb-init: configurarla

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Ciò che una base di conoscenza aggiunge non è un riassunto del codice: il codice descrive se stesso, e una copia se ne discosta. Init scrive tre cose:
1. **La struttura:**
   - il nucleo con la sua mappa, le regole per mantenerlo e la regola per l'apprendimento;
   - un `CLAUDE.md` che importa soltanto il nucleo;
   - la policy;
   - i file tematici per le aree del progetto.
2. **Ciò che sanno solo le persone:** a cosa serve il progetto, le decisioni e il loro perché, e cosa non fare. Viene dalle tue risposte, mai da supposizioni.
3. **Una mappa minima del progetto:** solo ciò che è lento da scoprire. Cioè come compilare, testare ed eseguire il progetto, i suoi punti d'ingresso e una breve tabella delle cartelle principali.

**I passi:**
1. **Un esame.** Legge ciò che Claude Code carica, i file tematici, la policy, i file di istruzioni di altri strumenti, i manifest, la CI, i documenti e le cartelle, e la dimensione e l'età della cronologia.
2. **Un'intervista**, ogni domanda saltabile:
   - a cosa serve il progetto, e per chi;
   - la lingua con cui parlarti (per impostazione predefinita, quella in cui scrivi) e la lingua della base di conoscenza (per impostazione predefinita, l'inglese);
   - le decisioni prese finora, cosa non va fatto e cosa non verrà costruito;
   - il modo di lavorare;
   - le convenzioni che il codice non mostra;
   - se tenere la base di conoscenza fuori dal controllo di versione (per impostazione predefinita, no);
   - la modalità di apprendimento (per impostazione predefinita, scrive da sé).
3. **Una proposta**, e una sosta finché non la approvi.
4. **La scrittura**: prima un backup, poi i file, poi la guardia (vedi [Sicurezza](#sicurezza)).

**Su un progetto che ha già delle istruzioni:**
- **Non sovrascrive mai.** Ciò che aggiunge va accanto al testo esistente, e la guardia verifica che ogni riga che c'era ci sia ancora. Una riga può anche essersi spostata in un altro file.
- **Un `CLAUDE.md` con contenuto** ha il suo testo spostato parola per parola in `AGENTS.md`, e diventa l'import.
- **Un `AGENTS.md` o una policy esistenti restano.** Vengono proposte solo le parti della struttura che mancano, con la loro voce.
- **I file di istruzioni di altri strumenti** (Copilot, Cursor, Gemini) vengono letti: le loro regole di progetto sono proposte per il nucleo, con la loro fonte. Nessuno viene eliminato.
- **Non divide né riordina.** Suggerisce la verifica, che dice se serve l'una o l'altra cosa.

**In un'altra lingua,** ogni file è scritto in quella lingua, con un'eccezione: la riga dei limiti di dimensione della policy resta in inglese, perché gli strumenti la leggono.

### forge-kb-check: è in forma?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Verifica il nucleo e i file tematici, e dà un verdetto.

**Cosa verifica:**
- **Contato da uno script,** in modo esatto e gratuito:
  - le dimensioni, rispetto ai limiti di dimensione del progetto;
  - le ripetizioni, parola per parola;
  - i riferimenti morti a file e percorsi che non esistono, e a una sezione solo dal suo titolo (`see "Sounds"`) quando quella sezione sta in un altro file, come lo lascia una divisione;
  - se `AI/.kb/` è ignorata dal controllo di versione;
  - cosa è cambiato da quando la base di conoscenza è stata registrata, per esempio una nuova sezione aggiunta in fondo al nucleo.
- **Giudicato dal modello:**
  - le ripetizioni con altre parole;
  - il testo vecchio;
  - le contraddizioni;
  - quali parti del nucleo appartengono a un solo argomento: la quota del nucleo che si potrebbe dividere.
- **Con `thorough`,** confronta anche fino a 10 affermazioni con il codice.

**Legge soltanto.** Scrive il suo rapporto e nient'altro, sotto `AI/.kb/`: `check-<time>.md` con un `.json` accanto, e `check-latest.json` per il pannello.

**I verdetti:**

| Verdetto | Quando | Cosa fare |
|---|---|---|
| ▲ **Dividilo** | Il nucleo supera il suo limite di dimensione, e metà o più si potrebbe dividere. Questo verdetto viene prima degli altri. | Esegui [l'ottimizzatore](#forge-kb-optimize-dividerla-dove-conviene-riordinarla): stima prima il bilancio, e sposta il testo parola per parola solo dove conviene. |
| ▲ **Dividilo ancora** | Lo stesso, dove esistono già file tematici. | Lo stesso. |
| ✓ **Lascialo così** | Il nucleo rientra nel suo limite di dimensione, con al massimo 5 rilievi di ripetizioni o testo vecchio, e nessun difetto. | Nulla. Il rapporto elenca i rilievi, se vuoi correggerli. |
| ✓ **Lascialo così, oltre il limite** | Lo stesso, ma il nucleo supera il suo limite. | Alza il limite di dimensione del nucleo al valore che il rapporto propone: la dimensione del nucleo più un decimo, arrotondata ai 5 KB superiori. Usa la riga `Limite di dimensione del nucleo` della pagina, o modifica la riga della policy. |
| ▲ **Riordinalo a mano** | Più di 5 rilievi, o un difetto, ma al massimo 10 in tutto. | Correggi i rilievi elencati (ognuno con `file:line`), o chiedi a Claude di correggerli. |
| ▲ **Riordinalo** | Più di 10 in tutto. | Esegui l'ottimizzatore con `tidy`: propone una modifica per ogni rilievo, e applica quelle che tieni. |

- **Un difetto conta qualunque sia la dimensione:** un riferimento morto, una contraddizione, o un'affermazione che il codice smentisce.
- **Gli ultimi quattro verdetti valgono** quando il nucleo rientra nel suo limite di dimensione, o lo supera con meno della metà divisibile.
- **Le soglie** (5, 10 e una metà) sono valori di giudizio. Sono state fissate su una manciata di progetti e sono uguali per ogni progetto.

**Cosa lascia fuori dal verdetto** (novità della 0.2.1):
- **I titoli e la riga d'intestazione di un file diviso** non contano come ripetizioni: una divisione lascia di proposito il titolo di una sezione spostata al suo vecchio posto.
- **Un rilievo lasciato così di proposito:** un rilievo che il riordino dell'ottimizzatore ha lasciato com'è, con il suo motivo, viene registrato in `AI/.kb/kept.json`. Il rapporto lo elenca sotto "Kept on purpose", e il verdetto lo lascia fuori finché il suo testo non cambia. Così il verdetto si assesta dopo un solo riordino.
- **Un riferimento che passa dal vecchio posto di una sezione spostata** porta ancora lì, grazie al rimando lasciato al suo posto. Il rapporto lo elenca per il riordino, che può farlo puntare al nuovo file.
- **I file tematici oltre il loro limite di dimensione** vengono elencati con il passo che li divide (il `plan` dell'ottimizzatore). Un file che un piano ha tenuto intero viene elencato a parte, con il suo motivo.

**Il risparmio stimato.** Il rapporto stima anche quanto avrebbe fatto risparmiare una divisione. Riproduce il lavoro interattivo registrato del progetto dalle trascrizioni locali di Claude Code, come se la parte del nucleo che si può dividere fosse già stata nei file tematici.
- È una proiezione, non una misurazione, e il verdetto non dipende da essa.
- Un progetto senza cronologia ottiene il guadagno per evento (una richiesta in cache, un avvio a freddo, un nuovo agente) e una giornata d'esempio, indicati come tali.

**Letture dei file tematici.** Dove esistono file tematici, il rapporto conta anche, dalle stesse trascrizioni locali, quante delle sessioni interattive più recenti (fino a 30) hanno letto ciascun file tematico. Un file letto in almeno la metà di esse, una volta che ci sono 10 sessioni, viene nominato: potrebbe appartenere al nucleo. È una misurazione, viene solo elencata, e il verdetto non dipende da essa. Si contano solo le letture del thread principale, non quelle di un subagente.

**Due modi di contare:**
- **`script`** (il predefinito): conta Node. È esatto e usa meno token.
- **`model`**: conta il modello da solo, senza bisogno di Node. Costa più token ed è meno esatto.
- Dove Node manca, la skill lo dice e offre la modalità modello. Non passa mai da sé all'altra.

### forge-kb-learn: farla crescere

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**La soglia.** Una voce entra solo se una sessione futura non potrebbe scoprirla dal codice in cinque minuti, e le farebbe risparmiare ore. Esempi sono una misurazione, un muro in cui si è sbattuto, un'alternativa scartata (e perché) o una trappola. "Nulla che valga la pena conservare" è una risposta valida e comune.

**L'apprendimento avviene in due modi:**
1. **Alla fine di un'attività, tramite la regola di apprendimento del nucleo**, che Init scrive. Claude si chiede se l'attività ha insegnato qualcosa che supera la soglia. Se sì, Claude lo scrive dove va, con le sue prove, lo registra nel log e chiude la risposta con una riga che dice cosa ha scritto. Nella modalità che prima propone, elenca invece i candidati. Se nulla supera la soglia, non dice nulla. Non serve un'esecuzione a parte.
2. **La skill, per una raccolta voluta:**
   - di questa sessione dalla sua ultima raccolta, fino all'ultima compattazione (ciò che è venuto dopo è ancora nel contesto di Claude);
   - o di una sessione passata del progetto (`session <id>`).

**Come lavora la skill:**
- **Legge un compendio della trascrizione della sessione:** le parole di entrambe le parti, una riga per ogni chiamata di strumento, le prime righe di un errore e le risposte dei subagenti. Lascia fuori il ragionamento e i risultati degli strumenti. Una sessione lunga viene letta a parti.
- **Corregge prima di aggiungere.** Ciò che il lavoro ha dimostrato sbagliato o superato viene per primo, ogni correzione come voce a sé.
- **Instrada ogni candidato:**
  - il nucleo, solo per ciò che dà forma a ogni attività;
  - un file tematico, dove sarà il lettore quando gli servirà;
  - un commento nel codice;
  - la memoria personale dell'assistente, per come a una persona piace lavorare. Le elenca soltanto, non le scrive;
  - o da nessuna parte.

**Le due modalità,** impostate nella policy:
- **Scrive da sé** (il predefinito): scrive le voci e registra ognuna in `AI/.kb/learn-log.md`, la più recente per prima. Una correzione conserva il vecchio testo nel log.
- **Prima propone:** elenca i candidati, numerati, con le loro prove, e si ferma. `► scrivi`, o la skill con `write 1 3`, scrive quelli che tieni.
- **`propose`** elenca sempre per prima, qualunque sia la modalità.

**Osserva ciò che ha scritto** (novità della 0.2.0):
- **Un rilevatore per una regola su un comando o sull'ambiente** (un programma mancante, una forma o un'opzione che un comando richiede, un percorso, una versione), mai per una decisione di progetto. Vedi [Prove delle regole](#prove-delle-regole).
- **Non riaggiunge mai ciò che hai tolto.** Quando una voce che il log dice di aver aggiunto è sparita dalla base di conoscenza, e l'ottimizzatore non l'ha spostata né riscritta, l'apprendimento la considera tolta da te e non la aggiunge di nuovo.

**Cosa non fa mai:**
- **Non toglie né rovescia mai la decisione di una persona**, come una regola che hai posto o un "won't do". Ti elenca invece la decisione.
- **Non fa mai commit.**

### forge-kb-optimize: dividerla dove conviene, riordinarla

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Fa due cose, e scrive solo dopo la tua approvazione:
1. **Dividere:** sposta dal nucleo ai file tematici, parola per parola, ciò di cui hanno bisogno solo alcune attività, dove il bilancio conviene. Divide anche i file tematici oltre il loro limite di dimensione.
2. **Riordinare:** corregge ciò che la verifica ha trovato (ripetizioni, testo vecchio, riferimenti morti) o, su richiesta, passa in rassegna ogni riga.

**Perché stima prima.** Spostare testo fuori dal nucleo fa risparmiare i suoi token a ogni richiesta di una sessione che non lo legge. Una sessione che lo legge ripaga i token del file, e ogni lettura richiede turni in più, ciascuno dei quali rilegge l'intero contesto. Nei nostri test una divisione ha fatto risparmiare il 20% su un progetto e costato il 15% in più su un altro: lì usciva poco dal nucleo, e la maggior parte delle attività rileggeva i nuovi file uno per uno. Perciò l'ottimizzatore stima il bilancio prima di proporre qualcosa, e non propone nulla quando non conviene.

**`plan`** (il predefinito) legge soltanto:
1. **Un campione delle attività del progetto stesso:** le 30 richieste più recenti dalle trascrizioni locali di Claude Code del progetto (la prima richiesta vera di una sessione, e ognuna dopo `/clear` o una lunga pausa). Con meno di 10, il modello scrive da sé 15 attività tipiche, e il rapporto lo dice.
2. **Il passaggio del modello:** una destinazione per ogni blocco del nucleo (resta, un nuovo file tematico, uno esistente), il nome e il trigger di ogni nuovo file, e per ogni attività del campione i file che leggerebbe. Un'attività il cui testo non dice di cosa tratta (un'approvazione, un "vai avanti") viene segnata come poco chiara e lasciata fuori.
3. **Le regole, da uno script:**
   - un file che metà delle attività o più leggerebbe resta nel nucleo;
   - due file letti insieme da almeno il 70% delle attività che ne leggono uno qualsiasi, uno dei due sotto i 3 KB, diventano uno solo;
   - un file sotto i 2 KB si unisce al file con cui viene letto più spesso, o resta nel nucleo;
   - viene contata anche la riga di ogni nuovo file nella mappa: viene caricata in ogni sessione.
4. **Il bilancio:** per ogni nuovo file, i suoi token a ogni richiesta di una sessione che non lo legge, contro 4 turni in più del contesto della sessione dove viene letto. La lunghezza e il contesto della sessione sono le mediane del progetto stesso, dalle sue trascrizioni; con meno di 3 sessioni registrate, i valori predefiniti (40 richieste, un contesto di 80k token), e il rapporto lo dice. I 4 turni a lettura sono stati calibrati su esecuzioni misurate di due progetti. Dove esistono già file tematici e ci sono abbastanza sessioni registrate, si usano le loro quote di lettura misurate.
5. **Il verdetto:** "dividilo" quando il risparmio netto raggiunge il 10% di ciò che il nucleo costa a una sessione; altrimenti "lascialo com'è" e, dove il nucleo supera il suo limite di dimensione, il consiglio di alzare il limite.

Il rapporto (`AI/.kb/optimize-<time>.md`) dà il nucleo prima e dopo, i nuovi file con i loro trigger e le loro quote, ciò che resta nel nucleo e perché, e il bilancio. Non mostra il testo di alcuna attività, solo conteggi e quote.

**File tematici oltre il loro limite di dimensione** (novità della 0.2.1). `plan` prende anche ogni file tematico che supera il suo limite di dimensione, a meno che un piano non l'abbia tenuto intero:
- **Il modello lavora dallo schema del file:** le sue sezioni, e una sezione oltre il limite come la sua parte iniziale e le sue sottosezioni. Legge una parte solo dove un titolo non dice abbastanza, mai l'intero file.
- **Un solo livello, nessun albero.** Un nuovo file sta accanto al suo genitore, e la mappa del nucleo lo nomina nella riga del genitore, con quando leggerlo: "Before a dialog read `AI/FRONTEND_DIALOGS.md` as well." Il titolo di una sezione spostata resta al suo vecchio posto, con sotto "Moved word for word to `FRONTEND_DIALOGS.md` on …", così i vecchi riferimenti portano ancora lì.
- **Il limite di dimensione decide cosa viene proposto; la stima informa soltanto.** Ogni voce dice quanto la divisione farebbe risparmiare o costerebbe in token a sessione, al prezzo di lettura dalla cache. Un file tematico si paga solo quando un'attività lo legge, quindi su una grande base di conoscenza una divisione spesso fa risparmiare poco, e il rapporto lo dice: "proposed for the size limit".
- **Lo spazio del nucleo.** Ogni nuovo file aggiunge una frase alla mappa del nucleo, a ogni richiesta. Al modello viene detto quanto spazio resta al nucleo, e preferisce pochi file ampi a molti file ristretti. Il rapporto dà la dimensione del nucleo con ogni voce: "The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB".
- **Tenuto intero:** un file che non si divide (una sola sezione senza sottosezioni, o un archivio che nessuna attività legge) resta intero, con il suo motivo. Una divisione che lascerebbe un file oltre il limite lo divide ulteriormente oppure dice perché quel file resta intero. Anche una divisione che lasci fuori dai numeri resta intera, per tua scelta. Ognuno viene registrato in `AI/.kb/kept.json` e non viene riproposto finché non cresce di un decimo. Per pianificarne di nuovo uno, nominalo: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. I rapporti stampano quel comando accanto a ogni file tenuto intero.

**`write`** è l'approvazione: esegui di nuovo la skill con `write`, o premi `► scrivi`. Per tenere solo alcune voci, dai i loro numeri: `write 2,4` o `write 1-5`. Tutto ciò che non è un numero o un intervallo viene rifiutato, e non viene scritto nulla. Lavora uno script, senza modello:
- prima un backup;
- i blocchi si spostano parola per parola, sotto i titoli sotto cui stavano; ogni nuovo file si apre con il suo titolo e una riga che dice quando leggerlo; la mappa riceve una riga per file, con solo il file e il suo trigger;
- ogni file mantiene i suoi fine riga;
- **il controllo delle righe:** ogni riga del vecchio nucleo deve trovarsi nei nuovi file parola per parola. In caso di mancanza, o di un errore della guardia, la scrittura viene annullata e il backup ripristinato;
- non scrive nulla se la base di conoscenza è cambiata dopo il piano;
- dopo la divisione di un file tematico, elenca i riferimenti che raggiungono una sezione spostata passando dal suo vecchio posto (il riordino successivo propone di farli puntare al nuovo file), e i file fuori dalla base di conoscenza che nominano un file diviso, come un comando o un agente, da controllare a mano.

**`tidy`** lavora dai rilievi dell'ultima verifica. Se la verifica è più vecchia dell'ultima modifica della base di conoscenza, chiede prima una verifica.
- Il modello propone una modifica per ogni rilievo: il testo vecchio esatto, il testo nuovo, il tipo e il perché.
- **Non** inventa mai una regola, non indebolisce un "deve" e non toglie la decisione di una persona né una riga "won't do". Una decisione di progetto resta anche dove il codice la mette in atto. Una contraddizione viene elencata per te, mai risolta. Dove uno dei suoi lati è la riga di apprendimento della policy, la riga `Apprendimento` della pagina la risolve con un tasto.
- **Può lasciare un rilievo com'è,** con il suo motivo: per esempio due voci della stessa forma che registrano cose diverse. `tidy write` lo registra, e la verifica lo lascia fuori finché il suo testo non cambia.
- Ricevi un elenco numerato. `tidy write`, con i numeri da tenere (nessuno: tutti), o `► scrivi`, le applica: un backup, ogni modifica solo dove il suo vecchio testo compare esattamente una volta, la riproduzione del log (le modifiche applicate al vecchio testo devono dare esattamente il nuovo testo), la guardia e un registro delle modifiche (`AI/.kb/changes-<time>.md`).

**`tidy full`** è il passaggio accurato su ogni riga di ogni file, solo su richiesta: un subagente per file, con le stesse regole, e un controllo in più, che ogni vecchia riga sia o conservata o giustificata da una modifica.
- **Quando conviene:** solo dopo un grande rifacimento, come molti documenti uniti, il primo riordino di un vecchio progetto o una grande divisione. Su una base di conoscenza tenuta in ordine a mano rende poco: nella nostra misurazione ne ha reso una più piccola dello 0.6%, e il suo valore sono state alcune correzioni, una delle quali un vero errore che la verifica non aveva visto.
- **Quanto costa:** circa $3–6 per una base di conoscenza di 115 KB, di più per una più grande. Oltre 200 KB si ferma prima con la sua stima, e `tidy full go` (o `► avvia` nella pagina) la esegue.
- **Cosa tenere d'occhio:** leggi l'elenco numerato prima di approvarlo. Riscrive il testo, e le contraddizioni spetta a te deciderle.

**Cosa non fa:** non crea un albero (ogni file tematico resta a un solo livello sotto la mappa del nucleo), non fa commit e non parte da sola: nessuna opzione la avvia. Il passaggio completo riformula soltanto: non divide nulla.

## Prove delle regole

Una regola su un comando o sull'ambiente si può confrontare con ciò che fanno le tue sessioni. L'apprendimento dà a una regola così un **rilevatore**, e la verifica conta, nelle tue sessioni, quante volte la regola è emersa, ha retto o è stata smentita.

- **Un rilevatore** nomina la sua regola (il file e le prime parole della regola come stanno lì) e tre pattern:
  - `scope`, sui comandi: quando la regola conta (`pytest`);
  - `confirm`, su un tale comando e il suo output: la regola ha retto (`python -m pytest` e i suoi test sono passati);
  - `contradict`, facoltativo: la regola non ha retto, per esempio il modo da cui mette in guardia ha funzionato. L'errore che ha insegnato la regola la conferma, quindi non è mai il contradict.
- **Viene accettato solo con prove.** Lo script dell'apprendimento tiene un rilevatore solo dove il suo `confirm` ha retto in almeno due delle sessioni più recenti del progetto, e nomina da sé quelle sessioni. Un pattern deve compilare, restare sotto i 200 caratteri e non contenere un gruppo ripetuto con una ripetizione dentro (che potrebbe girare all'infinito). Un rilevatore che non supera questi controlli viene escluso, e la regola resta com'è scritta.
- **Una volta accettato, è fisso.** Dopo può cambiare solo il suo `contradict`: una correzione può solo togliere una regola dalle prove, mai inventarla. Un nuovo rilevatore richiede un nuovo id.
- **La verifica lo conta**, con lo script, sulle 30 sessioni interattive più recenti: una sezione **Rule evidence** nel suo rapporto, una tabella delle regole con in quante sessioni ciascuna è emersa, ha retto ed è stata smentita, e le regole che non sono mai emerse. Una regola smentita più di recente di quando ha retto l'ultima volta è un rilievo, da 10 sessioni in su: potrebbe essere superata. Il verdetto non dipende da questo.
- **Il pannello** lo mostra sotto `Ultima verifica`: `regole  12 osservate · ▲ 1 smentite`.
- **I rilevatori sono locali,** in `AI/.kb/detectors.json`, accanto allo stato degli altri strumenti. La modalità modello della verifica (senza Node) non ne conta nessuno.

## Le due impostazioni della policy

La policy (`AI/README.md`) appartiene al progetto. Dice:
- cosa vale la pena scrivere, e dove va;
- che forma ha una voce: la regola o il fatto, il perché e come lo sappiamo (misurato, letto o dedotto);
- di correggere prima di aggiungere;
- come scrivere.

Due delle sue righe sono impostazioni che gli strumenti leggono:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **La modalità di apprendimento** è `writes on its own` o `proposes first`.
- **I limiti di dimensione:**
  - **I valori predefiniti sono 15 KB per il nucleo e 25 KB per un file tematico.** Sono valori di giudizio, non misurazioni.
  - **Un grande progetto ben organizzato può aver bisogno di un nucleo più grande in modo stabile.** La verifica allora dice "lascialo così, oltre il limite" e propone un nuovo valore.
  - **Senza la riga, valgono i valori predefiniti.** `► Init` aggiunge la riga accanto al testo esistente.
- **Cambiarli:**
  - La pagina cambia entrambe le impostazioni con una pressione, e prima fa un backup della policy.
  - I limiti di dimensione cambiano a passi di 5 KB, entro 5–100 KB per il nucleo e 10–100 KB per un file tematico.
  - Oppure modifica la riga a mano.
- **Entrambe le righe sono riconosciute solo in inglese, come scritte sopra.** In una base di conoscenza scritta in un'altra lingua, queste due righe restano in inglese.

## La pagina del pannello

`t` apre la pagina delle ottimizzazioni, una riga per ogni modo di spendere meno token. La sua riga `Base di conoscenza` apre questa pagina. `h` mostra l'aiuto della pagina.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="La pagina della base di conoscenza nel Forge HUD: una verifica rapida attende il turno, parte e trasforma il verdetto da riordinalo a mano a lascialo così"></p>

| Riga | Cosa mostra |
|---|---|
| `Sempre caricato` | I file del nucleo, la loro dimensione e una stima dei loro token. Sotto, `▲ oltre il limite di dimensione di 15 KB` quando il nucleo supera il suo limite. |
| `File tematici` | Quanti sono, dove, e la loro dimensione. `▲ 1 oltre 25 KB` quando un file supera il suo limite; un file che un piano ha tenuto intero non conta finché non cresce di un decimo. |
| `Ultima verifica` | Il verdetto con il suo segno, e quando è stata eseguita. Sotto, il risparmio stimato, `in automatico · ≈$0.31` quando è stato il mod ad avviare la verifica, e le [prove delle regole](#prove-delle-regole) (`regole  12 osservate · ▲ 1 smentite`) dove l'apprendimento ha scritto dei rilevatori. Una contraddizione compare sotto come `▲ 1 conflitto · decidi tu`; dove uno dei suoi lati è la riga di apprendimento della policy, una riga dice che la riga `Apprendimento` la risolve con un tasto. Finché resta una contraddizione, il verdetto non viene mai segnato come fatto. |
| `Modificati dopo` | I file modificati da quando la base di conoscenza è stata registrata, e quelli nuovi (`+AI/x.md`). `▲ una nuova sezione in fondo: …` quando il nucleo è cresciuto in fondo, che non è dove va la nuova conoscenza. |
| `Verifica  ► rapida  ► completa` | Esegue la verifica. |
| `Impara  ► ora  ► proponi` | Esegue l'apprendimento. `► ora` scrive o elenca, come dice la modalità del progetto. Sotto c'è l'ultima voce del log dell'apprendimento (`ultima volta: ✓ 3 voci`, oppure `ultima volta: niente conservato`). |
| `► Init` | Esegue Init. Accanto, `✓ la struttura è completa`, o ciò che manca alla struttura (`manca: la policy, …`). Un nucleo senza la regola di apprendimento lo dice in blu sotto di esso: Claude allora impara solo su richiesta, e `► Init` aggiunge la regola. |
| `► scrivi` | Compare quando `► Init` o `► proponi` ha finito in questa sessione, e approva ciò che ha proposto. |
| `Ottimizza  ► piano  ► riordina  ► tutto` | Esegue l'ottimizzatore: un piano che divide il nucleo e i file tematici oltre il loro limite, un riordino dall'ultima verifica, o il passaggio completo, che riformula soltanto. Sotto, la stima del passaggio completo dalla dimensione della base di conoscenza, e l'ultimo passo (`ultima volta: ▲ piano: dividi · 89.5 KB → 10.3 KB · ≈ +50%`, `ultima volta: ▲ piano: dividi 5 temi, 7 nuovi`, `ultima volta: ✓ modifiche scritte: 2`, `ultima volta: ▲ 31 restano così, da approvare`, `ultima volta: nulla da correggere · 1 conflitto tuo`). I suoi pulsanti attendono una prima verifica. |
| `► scrivi`, `► avvia` (Ottimizza) | L'approvazione che attende l'ultimo passo dell'ottimizzatore: `► scrivi` dopo un piano che dice dividi, un elenco di modifiche, o rilievi lasciati come sono; `► avvia` per il passaggio completo che si è fermato alla sua stima. Pulsa. |
| `Apprendimento  ● scrive da sé  ○ prima propone` | La modalità di apprendimento. Una pressione cambia la riga della policy. Mostrata quando il progetto ha una policy. |
| `Limite di dimensione del nucleo  − 15 KB +` | Il limite di dimensione del nucleo. Una pressione cambia la riga della policy. Attenuata, e non un pulsante, finché la policy non ha una tale riga. |
| `Limite di un file tematico  − 25 KB +` | Lo stesso, per un file tematico. |

- **Premere il pulsante di una skill:**
  - Mentre Claude lavora, la riga mostra `‖ in coda`.
  - Quando l'esecuzione parte, la riga mostra uno spinner finché non compare il suo risultato.
- **I segni:**
  - ciò che si può premere è ciano;
  - `●` segna il valore in uso, e `○` un altro valore;
  - `▲` significa che qualcosa merita uno sguardo.
- **Sotto ogni skill** una riga dice cosa fa ai file: `solo lettura: …` (Verifica), `scrive in AGENTS.md o AI/; ► proponi chiede prima` (Impara), `divide i file oltre il limite o riordina; ► scrivi` e `► tutto: solo riscrive · ≈ $… · conviene di rado` (Ottimizza), `propone, scrive dopo ► scrivi; non sovrascrive mai` (Init).
- **Cosa pulsa**, una cosa alla volta: il `► scrivi` o `► avvia` dell'ottimizzatore mentre il suo ultimo passo ti attende; altrimenti `► piano` su un verdetto "dividilo", `► riordina` su "riordinalo" (a meno che non restino solo contraddizioni, che solo tu puoi risolvere), poi `► piano` dove un file tematico supera il suo limite di dimensione. Quando l'ottimizzatore ha risposto alla verifica, resta fermo fino alla verifica successiva. Mentre gira il turno di Claude, nulla pulsa: una pressione resterebbe solo in coda. `► tutto` non pulsa mai: raramente conviene.
- **Finché la base di conoscenza non è configurata** (un nucleo con una policy), un blocco `Primi passi` prende il posto delle skill:
  - passi numerati: `► Init`, poi Verifica, Impara e Ottimizza, attenuati e segnati `dopo Init`, senza pulsante finché Init non ha scritto la struttura;
  - il passo da fare pulsa, e un richiamo a parole accanto lo dice: `← inizia qui` accanto a `► Init`, poi `← quando Claude ha proposto` accanto a `► scrivi`;
  - sotto `► Init`, ciò che manca alla struttura (`manca: …`); un progetto senza alcuna base di conoscenza dice "Ancora nulla viene caricato in ogni sessione." sopra il blocco;
  - la modalità di apprendimento e i limiti di dimensione compaiono quando Init ha scritto la policy.
  - Digitata, ogni skill parte comunque: il blocco serve solo da guida.
  - Quando la struttura è configurata, la pagina si mostra per intero, e `► rapida` pulsa con `← poi: un primo verdetto` fino alla prima verifica.
  - Con l'opzione Movimento disattivata nulla pulsa; i richiami restano.

**Le sue opzioni** stanno in fondo alla pagina. Sono anche in `/config`, come "Base di conoscenza: …".

| Opzione | Predefinito | |
|---|---|---|
| Verifica con | `script` | Come conta la verifica quando la avvia un pulsante: `script` (Node; esatto, meno token) o `model` (senza Node; più token, meno esatto). `off` non mostra numeri dal vivo nella pagina, solo quelli dell'ultimo rapporto, e non esegue alcuna automazione. |
| Automazione | attiva | Ricalcola i numeri della pagina una volta quando parte una sessione, dopo un turno che ha modificato un file della base di conoscenza, e al suo timer. Un problema mette un `▲` giallo accanto a `t`. Legge soltanto file e non costa token. |
| Timer | 10 minuti | Con l'automazione attiva, ricalcola anche ogni tot minuti (0, 5, 10 o 30), così che si veda anche una modifica fatta in un altro editor. |
| Verifica da sé | disattivata | Con l'automazione attiva, quando trova un nuovo problema il mod avvia da sé `► rapida`. Lo fa una volta per ogni stato della base di conoscenza, quando Claude è inattivo. **Costa token**: circa $0.2–0.6 su Claude Opus 5.5 ai prezzi API. |
| Impara da sé | disattivata | Dopo che la conversazione è stata compattata, il mod avvia l'apprendimento alla fine del turno, una volta per compattazione. **Costa token.** Finché è disattivata, un `▲` dopo una compattazione dice che potrebbe valere la pena eseguire l'apprendimento. |

## Sicurezza

- **Un backup prima di ogni scrittura.** Init, l'apprendimento, l'ottimizzatore e le due impostazioni della pagina fanno prima un backup dei file che cambieranno, in `AI/.kb/backup-<time>/`. I file di istruzioni spesso non sono committati o sono ignorati, perciò non ci si può affidare a git per riaverli. Un'esecuzione che non ha cambiato nulla rimuove il suo backup.
- **Una guardia dopo ogni scrittura.** Init e l'apprendimento confrontano le righe dei file prima e dopo.
  - **Per Init, questi sono errori:**
    - una riga rimossa o sostituita (una riga spostata in un altro file va bene);
    - un segnaposto rimasto nel testo;
    - un file tematico mancante dalla mappa;
    - una struttura con una parte mancante.
  - **Per l'apprendimento, questi sono errori:**
    - la decisione di una persona rimossa;
    - un file tematico senza riga nella mappa.
  - **Una correzione è ammessa**, ed elencata per il log.
  - **La divisione dell'ottimizzatore** è trattata come Init (una riga può spostarsi, mai sparire), e il suo riordino come l'apprendimento. In caso di errore annulla da sé la scrittura.
  - **Cosa succede a un errore:** la skill lo corregge dal backup e riesegue la guardia.
- **Permessi stretti.** Ogni skill può scrivere solo questi file:
  - la verifica: `AI/.kb/`;
  - Init e l'apprendimento: `CLAUDE.md`, `AGENTS.md` e `AI/`;
  - e Init anche `.gitignore`;
  - l'ottimizzatore: `AI/.kb/` (le sue risposte); il suo script cambia la base di conoscenza solo in un passo `write` che hai chiesto.
  - Tutto il resto non è pre-approvato: gli usuali permessi di Claude Code si applicano a esso.
- **La pagina scrive un solo file:** le due righe della policy, a una pressione, dopo un backup.
- **Mai:** un commit, un push, una modifica al codice, o l'esecuzione di una build o di un test.

## Requisiti

- **Claude Code 2.1.328 o successivo**, con il mod installato.
- **Node.js 22.18 o successivo** per gli script delle skill, che eseguono direttamente TypeScript. Senza di esso:
  - la verifica offre la sua modalità modello;
  - Init e l'apprendimento proseguono senza lo script. Fanno comunque prima un backup di ogni file, ma non c'è guardia né stato registrato, e lo dicono.
- Le skill sono semplici skill di agente. GitHub Copilot CLI le ha caricate in un test, ma è supportato solo Claude Code.

## Costo e dati

- **Un'esecuzione è un normale turno della tua sessione, sul suo modello.** Costa token ai prezzi API, o pesa sui limiti d'uso del tuo piano con un abbonamento.
- **Quanto sono costate le esecuzioni nei nostri test.** Sono esempi misurati, non promesse: novembre 2026, Claude Opus 5.5, prezzi API, una manciata di progetti.
  - un Init: $0.6–1.0;
  - un apprendimento: $0.25–0.8;
  - una verifica rapida: $0.2–0.6;
  - un piano dell'ottimizzatore: $0.6–0.75; un riordino: circa $0.25; un passo `write`: $0.15–0.45 (il turno; lo spostamento stesso è uno script);
  - un passaggio completo: circa $3–6 per 115 KB.
- **L'automazione e il suo timer leggono soltanto file e non costano token.** Solo Verifica da sé e Impara da sé avviano esecuzioni da sole, ed entrambe sono disattivate per impostazione predefinita.
- **Cosa viene letto:**
  - i file del progetto;
  - per l'apprendimento e il risparmio stimato, le trascrizioni locali di Claude Code di questo progetto (`~/.claude/projects/<project>/`);
  - per il piano dell'ottimizzatore, il testo delle richieste più recenti in quelle trascrizioni (al massimo 30, ciascuna tagliata a 400 caratteri), come suo campione. Va al modello della tua sessione come qualsiasi file che Claude legge; il suo rapporto contiene solo conteggi.
- **Cosa lascia la tua macchina:** nulla oltre le chiamate al modello della tua sessione di Claude Code. Vedi [PRIVACY.md](../PRIVACY.md).

## Cosa non c'è ancora

- **Il bilancio dell'ottimizzatore è una stima.** I suoi 4 turni a lettura sono stati calibrati su due progetti, e il suo campione è il giudizio del modello su quali file leggerebbe ogni attività. Dopo una divisione, la sezione "Topic file reads" della verifica mostra le letture reali.
- **Un file tematico si divide solo ai suoi titoli.** Una sezione oltre il limite di dimensione senza sottosezioni non si può dividere, e resta intera; raggrupparla a mano sotto delle sottosezioni permette a un piano successivo di dividerla.
- **La divisione di un file tematico serve al suo limite di dimensione più che ai token.** Un file tematico si paga solo quando un'attività lo legge, quindi la sua stima è un'indicazione: sul nostro secondo progetto, la stima di ogni divisione proposta era una piccola perdita.
- **Le soglie e i limiti di dimensione predefiniti sono valori di giudizio.** Vengono da una manciata di progetti, da uno vuoto a uno il cui nucleo era cresciuto oltre i 50 KB.
- **La parte del modello in una verifica può differire da un'esecuzione all'altra.** La parte dello script è esatta.
