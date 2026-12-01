# Dieta dei token

> **Novità della 0.2.0.** Una pagina del pannello che misura ciò che ogni richiesta di un progetto porta senza usarlo, propone di escludere gli strumenti che il progetto non usa mai e segnala un agente che continua a incappare nello stesso errore. Legge soltanto file sulla tua macchina, non chiama alcun modello e non costa token. Cambia qualcosa solo quando premi un pulsante della sua pagina. Le parti non ancora realizzate sono elencate in [Cosa non c'è ancora](#cosa-non-cè-ancora).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Video: la Dieta dei token, 1 minuto e 34 secondi"></a><br>Un video di 1:34, con narrazione in inglese.</p>

Ogni richiesta che Claude Code invia porta con sé più della tua conversazione: le descrizioni dei suoi strumenti, l'elenco degli strumenti che può caricare a richiesta, le istruzioni dei server MCP, l'elenco delle skill. Quasi tutto è lì nel caso serva. In un dato progetto, buona parte non serve mai.

La Dieta dei token guarda ciò che le sessioni di un progetto hanno davvero usato, lo confronta con ciò che ogni richiesta porta e mostra la differenza, in token a richiesta e come costo di una settimana. Dove le prove sono solide, propone di escludere uno strumento o un server MCP dalle sessioni di quel progetto.

Come abbiamo misurato, e quali altri modi di risparmiare token abbiamo provato, è in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.it.md#dieta-dei-token).

## Indice

- [Dove vanno i token](#dove-vanno-i-token)
- [Primi passi](#primi-passi)
- [Strumenti](#strumenti)
  - [La misurazione](#la-misurazione)
  - [Quando uno strumento viene proposto](#quando-uno-strumento-viene-proposto)
  - [Escludi, tieni, ripristina](#escludi-tieni-ripristina)
  - [Se uno strumento escluso serve comunque](#se-uno-strumento-escluso-serve-comunque)
- [Il segno di ciclo](#il-segno-di-ciclo)
- [Le impostazioni](#le-impostazioni)
- [Vantaggi e svantaggi](#vantaggi-e-svantaggi)
- [La pagina del pannello](#la-pagina-del-pannello)
- [Prove delle regole](#prove-delle-regole)
- [Sicurezza](#sicurezza)
- [Costo e dati](#costo-e-dati)
- [Un esempio](#un-esempio)
- [Cosa non c'è ancora](#cosa-non-cè-ancora)

## Dove vanno i token

- **Ogni richiesta porta gli strumenti della sessione.** La descrizione di uno strumento integrato o, per uno strumento caricato a richiesta, una riga nell'elenco di tali strumenti; lo stesso per gli strumenti di ogni server MCP; le istruzioni dei server MCP; l'elenco delle skill; le descrizioni degli agenti personalizzati.
- **La cache dei prompt rende tutto questo economico, non gratuito.** Dopo la prima richiesta di una sessione, queste parti vengono lette dalla cache a una frazione del prezzo di input. Si pagano comunque a ogni richiesta e vengono scritte di nuovo nella cache ogni volta che parte una sessione o un agente, o che la cache scade. Ogni subagente porta la propria copia.
- **Il pannello non tocca mai gli strumenti di una conversazione in corso.** Cambiare gli strumenti a metà conversazione spezzerebbe la sua cache, e costerebbe più di quanto fa risparmiare. Uno strumento escluso sparisce dalla prossima sessione, o dalla prossima compattazione della conversazione, quando la cache viene comunque ricostruita.
- **Una seconda fonte, più piccola, è un turno bloccato:** un agente che esegue di continuo lo stesso comando fallito. Il pannello lo segnala, così puoi intervenire. Da sé non fa nulla.

## Primi passi

1. Apri con `t` la pagina delle ottimizzazioni del pannello. La sua riga **Dieta dei token** mostra la parte inutilizzata, per esempio `~2.4k inutilizzati a richiesta ▸`.
2. Premi la riga per aprire la sua pagina. Misura di nuovo mentre si apre; la prima misurazione richiede qualche secondo.
3. Tutto qui. La pagina misura da sé una volta al giorno, poco dopo un avvio interattivo, e dice quando qualcosa merita uno sguardo: un `▲ 2 nuove` giallo sulla riga e un `▲` accanto a `t` sull'albero.

Un progetto nuovo mostra `ancora poche sessioni: 1 su 3` finché non sono registrate tre sessioni interattive, e non propone nulla finché non ci sono le prove descritte sotto.

## Strumenti

### La misurazione

- **Ciò che la sessione carica** viene da Claude Code stesso: l'elenco degli strumenti della sessione e la sua suddivisione del contesto, entrambi letti in locale, senza alcuna richiesta all'API.
- **Ciò che il progetto ha usato** viene dalle trascrizioni di Claude Code di questo progetto, su questa macchina: quali strumenti sono stati eseguiti, nella conversazione principale e in ogni subagente, quali skill sono state avviate, quali tipi di agente.
- **Inutilizzato** è ciò che la sessione carica e nessuna delle 30 sessioni interattive più recenti ha usato. La pagina lo mostra per gruppo, con gli strumenti e i server MCP uno per uno, i più pesanti per primi:
  - **strumenti integrati** e **server MCP** (un server conta solo quando nessuno dei suoi strumenti è stato eseguito): questi possono essere esclusi;
  - **istruzioni MCP**, **skill** e **tipi di agente**: per ora solo misurati.
- **Il costo di una settimana** è la parte inutilizzata moltiplicata per le richieste della conversazione principale degli ultimi sette giorni, al prezzo di lettura della cache, più una scrittura in cache a sessione. Conta solo la conversazione principale, quindi è un minimo, e la pagina lo dice (`≥ $1.20 a settimana · stima`).
- Una dimensione che Claude Code non dettaglia viene stimata dal nome dello strumento e contrassegnata con `~`.

### Quando uno strumento viene proposto

Uno strumento viene proposto per l'esclusione solo con prove solide:

- **dal suo ultimo uso, almeno 10 sessioni interattive in almeno 14 giorni** ne sono rimaste senza;
- uno strumento raro ma costoso da rimpiangere chiede il triplo (`NotebookEdit`: 30 sessioni in 42 giorni);
- un server MCP viene proposto per intero, e solo quando nessuno dei suoi strumenti è stato eseguito.

La pagina conserva una piccola registrazione di ogni sessione letta e dell'ultimo giorno d'uso di ogni strumento, per 60 giorni. Così le prove possono coprire più giorni delle 30 sessioni che misura, e nessuna trascrizione viene letta due volte. In una nuova installazione la prima proposta arriva quando si sono accumulati 14 giorni di cronologia.

**Mai proposti**, qualunque siano le prove: la superficie di lavoro (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), gli strumenti tuoi (`AskUserQuestion`, la modalità piano, l'elenco delle attività, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) e il web (`WebFetch`, `WebSearch`). Uno strumento mancante tra questi peggiorerebbe subito una sessione.

### Escludi, tieni, ripristina

Sotto ogni proposta:

- **`► escludi`** toglie lo strumento, o ogni strumento del server MCP, dalle sessioni di questo progetto. Viene conservato per il progetto nell'archivio proprio del pannello; nessun file viene scritto, nulla cambia in git.
- **`✕ tieni`** lo tiene, e la pagina non lo propone mai più. Il suo `► escludi` resta, se cambi idea.
- **`► escludi tutti`**, accanto al nome di un gruppo, esclude tutte le proposte del gruppo in una volta.

Ciò che è escluso compare sotto **Esclusi**, con quanto fa risparmiare a richiesta, e un **`↺ ripristina`** sotto ciascuno; **`↺ ripristina tutti`** accanto al suo nome li riporta tutti. Una volta ripristinato, lo strumento torna e da lì in poi viene tenuto.

**Quando ha effetto:** l'elenco degli strumenti della sessione cambia subito, e anche un interruttore della pagina. Una conversazione in corso conserva gli strumenti che ha già dichiarato fino alla sua prossima compattazione, così la sua cache regge; uno strumento che aveva solo elencato esce dall'elenco con una breve nota al modello. Una nuova sessione parte senza.

### Se uno strumento escluso serve comunque

La sessione non lo offre più, e una sua chiamata viene rifiutata con un motivo. Apri la pagina e premi `↺ ripristina`: la prossima sessione lo avrà di nuovo. Disattivare **Escludi strumenti**, o l'intera Dieta dei token, restituisce subito tutti gli strumenti. Lo stesso vale se spegni o rimuovi il mod: ciò che ha escluso vive solo finché è in esecuzione.

## Il segno di ciclo

- **Cosa conta:** le ultime 40 chiamate di strumento di ogni agente, anche della conversazione principale. Un errore è una chiamata terminata con un errore, riconosciuta dalla sua prima riga significativa, con percorsi, numeri e indirizzi mascherati, in modo che lo stesso errore sia riconosciuto.
- **Cosa non è un errore:** un permesso che hai rifiutato, un'interruzione (Esc) e una ricerca che non ha trovato nulla (`grep`, `rg`, `findstr`, `diff`, `test` senza output).
- **`↻3`**, giallo, accanto al nome di un agente: lo stesso errore è tornato tre volte nelle sue ultime chiamate. La riga sotto il nome lo dice a parole: `stesso errore 3×`.
- **`sembra bloccato`**: una lettura più severa, quando la finestra è lunga, molti file vengono modificati ancora e ancora, gli errori sono frequenti e una buona parte di essi si ripete.
- Il segno della conversazione principale riparte dal tuo prompt successivo.
- **Osserva soltanto.** Non ferma mai un turno o un agente e non invia alcun messaggio. È un segno perché tu guardi la trascrizione dell'agente e intervenga.

## Le impostazioni

Tutte e tre sono attive per impostazione predefinita, e tutte e tre stanno in cima alla pagina della Dieta dei token e in `/config`.

| Impostazione | Predefinito | Cosa fa |
|---|---|---|
| Dieta dei token (`tokenDiet`) | attivo | L'intera pagina: la misurazione, le proposte, il segno di ciclo. Disattivata: nulla viene letto o misurato. |
| Segno di ciclo (`dietLoops`) | attivo | Il `↻` accanto a un agente. |
| Escludi strumenti (`dietTools`) | attivo | Le proposte e i loro pulsanti, e ciò che è escluso. Disattivata: nulla viene proposto o escluso, e ciò che era escluso torna. |

- **Disattiva il segno di ciclo** quando il tuo lavoro ripete di proposito un comando fallito, come una lunga sessione di debug che esegue lo stesso test di continuo.
- **Disattiva Escludi strumenti** quando la tua organizzazione gestisce gli strumenti della sessione, o quando preferisci non cambiarli affatto. La misurazione resta.
- **Disattiva la Dieta dei token** quando non vuoi che il pannello legga le tue trascrizioni.

## Vantaggi e svantaggi

| Cosa guadagni | Cosa può costare |
|---|---|
| Meno token a ogni richiesta, e in ogni subagente, per gli strumenti che un progetto non usa mai | Uno strumento escluso che un compito successivo avrebbe usato: la sessione rifiuta la sua chiamata finché non lo ripristini |
| Un numero per ciò che la sessione porta, per gruppo, dal tuo stesso lavoro | Le trascrizioni vengono lette sulla tua macchina (si conservano nomi e conteggi, mai il testo del lavoro) |
| Un segno quando un agente sbatte di continuo contro lo stesso muro | Un segno dove ripeti un errore di proposito (disattivalo) |
| Nessuna chiamata al modello, nessun token, nulla cambia senza una pressione | Una prima proposta solo dopo due settimane di cronologia |

## La pagina del pannello

<p align="center"><img src="hud-diet.gif" width="440" alt="La Dieta dei token nel Forge HUD: quattro nuove proposte nella pagina delle ottimizzazioni, poi la sua pagina; un server e uno strumento vengono esclusi, e lo strumento viene ripristinato"></p>

- **La riga nella pagina delle ottimizzazioni:** `Dieta dei token   ~2.4k inutilizzati a richiesta ▸`; mentre misura, uno spinner; `▲ 2 nuove` in giallo per le proposte che non hai ancora visto, e il suo `▸` pulsa quando nient'altro nella pagina lo fa.
- **La pagina della Dieta dei token**, dall'alto:
  - i tre interruttori, ciascuno con una riga di spiegazione;
  - **Strumenti:** `Non usato qui` in token a richiesta, la stima della settimana, i gruppi con gli strumenti e i server uno per uno, ogni proposta con `► escludi   ✕ tieni`, una già tenuta con `tenuto`, e `► escludi tutti` accanto a un gruppo con proposte;
  - **Esclusi**, con `↺ ripristina tutti` accanto e `↺ ripristina` sotto ciascuno;
  - **Misurato su:** le sessioni e i giorni su cui si basa, e quando ha misurato;
  - una nota.
- **Sull'albero:** `↻n` accanto a un agente, e un `▲` accanto a `t` finché ci sono nuove proposte in attesa.
- **`h` nella pagina** apre il suo aiuto, che spiega ogni riga, segno e pulsante.

## Prove delle regole

L'apprendimento della base di conoscenza può ora dare a una regola su un comando o sull'ambiente un **rilevatore**, e la verifica della base di conoscenza conta quante volte tali regole sono emerse, hanno retto o sono state smentite nelle tue sessioni. Una regola che le sessioni hanno smentito di recente è contrassegnata con `▲` nella pagina della base di conoscenza. Fa parte degli strumenti della base di conoscenza: vedi [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.it.md#prove-delle-regole).

## Sicurezza

Ciò che la Dieta dei token non fa mai:

- **chiamare un modello** o spendere un token;
- **cambiare qualcosa senza una pressione:** non esclude mai uno strumento da sola;
- **toccare gli strumenti di una conversazione in corso**, il che spezzerebbe la sua cache;
- **scrivere un file per gli strumenti**, o toccare le tue regole di permesso, o git;
- **fermare un turno o un agente**, o inviare un messaggio a uno di essi;
- **escludere la superficie di lavoro, i tuoi strumenti o il web.**

## Costo e dati

- **È gratuita.** Non chiama alcun modello.
- **Cosa legge:** le trascrizioni di Claude Code del progetto in cui ti trovi, sotto `~/.claude/projects/` (o `CLAUDE_CONFIG_DIR`), solo la parte nuova di ciascuna dall'ultima lettura; l'elenco degli strumenti della sessione e la suddivisione del contesto, entrambi locali.
- **Cosa conserva,** nell'archivio proprio del pannello su questa macchina (`~/.claude/plugins/store/`): per ciascuna delle 30 sessioni più recenti, i nomi degli strumenti, delle skill e dei tipi di agente che ha usato e le sue richieste al giorno; la registrazione degli ultimi 60 giorni (il giorno di ogni sessione, l'ultimo giorno d'uso di ogni strumento); l'ultima misurazione; ciò che hai escluso, tenuto e visto. Mai il testo del tuo lavoro.
- **Nulla lascia la tua macchina.**
- **Per rimuoverla:** disattiva la Dieta dei token; ciò che conserva viene rimosso con l'archivio del mod.

## Un esempio

Sulla macchina dove è stata costruita, un progetto ha misurato alla sua prima esecuzione dal vivo:

- inutilizzati, a richiesta: **~15.6k token**: 21 strumenti integrati (~3.6k), 15 server MCP (~2.1k), le istruzioni di 5 server MCP (~2.2k), 46 skill (~7.7k);
- il costo di una settimana, al prezzo di lettura della cache, della sola conversazione principale: **almeno $13**;
- la misurazione ha letto 362 MB di trascrizioni in circa due secondi.

Sono i numeri di una sola macchina, dati come esempio: i tuoi dipendono dagli strumenti, dai server MCP e dalle skill che hai installato, e da come lavori. Le misurazioni dietro la Dieta dei token sono in [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.it.md#dieta-dei-token).

## Cosa non c'è ancora

- **Escludere skill, istruzioni MCP o tipi di agente:** solo misurati.
- **Un suono o una notifica per il segno di ciclo**, e un messaggio già pronto per un agente bloccato: il replay delle nostre sessioni ha trovato troppi pochi turni bloccati per giustificarli, perciò è stato costruito solo il segno.
- **Fatti sull'ambiente appresi dagli errori** (per esempio, un programma mancante e la forma che funziona): previsti, ma troppo rari nelle nostre sessioni per costruirli per ora.
- **Una modalità automatica** che esclude uno strumento senza una pressione: non prevista.
