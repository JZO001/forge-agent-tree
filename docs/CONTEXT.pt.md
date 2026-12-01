# Contexto

> **Novo na 0.2.0.** A página do contexto no painel: o contexto da conversa num relance, uma compactação a um toque e, quando o contexto cresceu até ao ponto em que compactar compensa, a própria compactação, ou, com um interruptor, só uma sugestão. Lê o que o Claude Code reporta sobre a sessão. Desde a 0.2.1 o seu modo automático vem ligado por predefinição: corre `/compact`, uma chamada de resumo que custa tokens. Desligado, a página não corre nada que custe tokens, a menos que confirme uma compactação.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Vídeo: a página do contexto, 1 minuto e 4 segundos"></a><br>Um vídeo de 1:04, narrado em inglês.</p>

Cada pedido que o Claude Code envia leva a conversa inteira. A cache de prompts torna cada token barato, mas a conversa é lida de novo em cada pedido, por isso uma conversa longa custa mais a cada turno. Uma compactação substitui a conversa por um resumo, e cada pedido depois dela leva menos. O Claude Code só compacta por si perto do limite da janela de contexto, ou após cerca de uma hora de inatividade. Numa janela de 1M isso deixa um longo trecho em que cada pedido paga várias centenas de milhares de tokens.

A página do contexto mostra em que ponto está a conversa, e diz quando uma compactação pouparia mais do que custa. Como fizemos as contas em transcrições reais está em [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pt.md#compactação-num-limiar).

## Índice

- [O que faz uma compactação](#o-que-faz-uma-compactação)
- [Primeiros passos](#primeiros-passos)
- [Como funciona](#como-funciona)
  - [O limiar e a base](#o-limiar-e-a-base)
  - [Quando espera](#quando-espera)
  - [A sugestão](#a-sugestão)
  - [Por si](#por-si)
- [As definições](#as-definições)
  - [Global ou esta sessão](#global-ou-esta-sessão)
- [O que ganha, e quando](#o-que-ganha-e-quando)
- [A página do painel](#a-página-do-painel)
- [Riscos](#riscos)
- [O que não faz](#o-que-não-faz)
- [Custo e dados](#custo-e-dados)

## O que faz uma compactação

- **Cada pedido lê a conversa inteira** da cache de prompts. No Claude Opus 5.5 uma leitura da cache custa $0.20 por milhão de tokens, por isso uma conversa de 450k tokens custa cerca de $0.09 por pedido só para ser lida, antes de qualquer trabalho.
- **`/compact` envia a conversa ao modelo uma vez e pede um resumo.** A conversa continua a partir do resumo. Na nossa verificação em direto, 452 567 tokens passaram a 17 005 em 48 segundos, por cerca de $0.41.
- **O que um pedido leva logo a seguir é a base:** as ferramentas, as instruções e o resumo. Nas nossas transcrições foi de 67–139k tokens.
- **Uma compactação tem o seu preço:** a chamada de resumo, a nova base escrita na cache, uma espera (83 segundos na mediana das nossas transcrições), e detalhes que se perdem, por isso o Claude pode voltar a ler ficheiros.
- **O Claude Code compacta por si** perto do limite da janela (a 93–97% nas nossas transcrições), e após cerca de uma hora de inatividade, pouco antes de a cache expirar.

## Primeiros passos

Prima `t` no painel, depois `Contexto`. Não há nada a configurar: por predefinição o painel compacta por si a 50%, com as definições próprias desta sessão.

1. A primeira linha da página, `Contexto`, mostra a parte e os tokens. Prima-a para compactar agora: um painel pede-lhe que confirme (`► compactar agora`).
2. No limiar o painel corre `/compact` no fim do turno; o registo anota-o.
3. Para decidir você, desligue `Por si`: vem uma sugestão em vez disso (um aviso, um sino descendente, o `▾` do cabeçalho a pulsar), e você abre a página e decide.

O `▾` antes da parte do contexto no cabeçalho abre a mesma confirmação a partir da árvore.

## Como funciona

### O limiar e a base

No fim de cada turno principal, o painel lê o contexto que o Claude Code mediu para esse turno, e compara-o com um ponto:

- **O ponto** é o maior de dois valores: a parte da janela dada pelo limiar (50% por predefinição), e a última base mais 200k tokens.
- **Nunca acima de 90%:** aí a compactação do próprio Claude Code vem primeiro, por isso o painel deixa-a fazer.

Três exemplos, com uma base de 78k tokens:

| Janela | Limiar | O ponto |
|---|---|---|
| 1M | 50% | 500k tokens (o limiar) |
| 1M | 20% | 278k tokens (a base + 200k) |
| 200k | qualquer | nenhum: a base + 200k fica acima de 90%, por isso a compactação do próprio Claude Code basta |

**A base** é o primeiro pedido medido após uma compactação. Até se ver uma compactação, é a primeira medição da sessão, no máximo 100k tokens (uma sessão retomada ou recarregada mede primeiro a conversa inteira). Entre uma compactação e o pedido seguinte ainda não há nenhuma: a página diz `medida no próximo pedido`.

### Quando espera

O painel só decide no fim de um turno, e só quando todas estas condições se verificam:

- o contexto está medido, não a estimativa `~` que o Claude Code dá antes de uma resposta;
- nenhum subagente ou execução de workflow está a trabalhar: o seu resultado chegaria a uma conversa já resumida;
- nenhuma compactação espera ou corre;
- a última compactação foi há pelo menos 10 minutos.

Por isso, ligar `Por si` não inicia nada por si só: decide o fim da resposta seguinte. Quando o contexto já passou o ponto, a linha `Próxima` da página diz o que vem: `no fim da vez: compactação`, `no fim da vez: sugestão`, ou `atingido` quando a sugestão já veio.

### A sugestão

Com `Por si` desligado, uma vez por ciclo, isto é, até à compactação seguinte, o painel diz que compactar compensa:

- **um aviso:** `Contexto 52%: compactar agora poupa ~$0.08 por pedido · ▾ no cabeçalho`;
- **um sino descendente** (`Compactação` na página de sons);
- **o `▾` do cabeçalho** antes da parte do contexto pulsa, até uma compactação;
- **a página do contexto** mostra a parte da linha `Contexto` a amarelo com `▲`, e sob ela `▲ compensa compactar: ~$0.08 a menos por pedido`; a linha `Contexto` da página de otimizações, e `t` na linha de teclas, também mostram um `▲`.

A poupança são os tokens acima da base ao preço de leitura da cache do modelo. É uma estimativa, antes do que a compactação perde.

### Por si

Com `Por si` ligado (a predefinição), no ponto o painel corre `/compact` ele próprio no fim do turno, como se o tivesse escrito. Não vem nem aviso nem som; o registo anota-o (`compactado (auto · 45%)`). Se o comando não correr, um aviso diz porquê.

## As definições

Na página do contexto, sob o seu estado:

| Definição | Predefinição | |
|---|---|---|
| `Limiar` | 50% | A parte da janela a partir da qual compactar compensa: de 20% a 90% em passos de 5, ou desligado. |
| `Por si` | on | No ponto o painel corre `/compact` ele próprio no fim do turno, em vez da sugestão. Custa uma chamada de resumo. |
| `Som` | on | O sino da sugestão, uma vez por ciclo. A página de sons também o liga e desliga (`Compactação`). |
| `Aviso` | on | O aviso da sugestão, uma vez por ciclo. |

Com o limiar desligado, as outras três esperam: ficam esbatidas e mantêm os seus valores. Com `Por si` ligado, o som e o aviso esperam. Em `/config` as opções são `compactAt`, `compactAuto`, `soundCompact` e `compactToast`.

### Global ou esta sessão

A linha acima delas, `Definições  ○ Global  ● Esta sessão`, escolhe que definições valem nesta sessão:

- **Global:** as opções acima, as mesmas em todas as sessões, tal como o `/config` as guarda. Uma alteração feita aqui vai para o `/config`.
- **Esta sessão:** as próprias da sessão, à parte do `/config`. Valem por predefinição (desde a 0.2.1), por isso uma alteração feita aqui fica nesta sessão.
- **Uma sessão começa com ambas iguais**, tiradas das opções globais tal como estão nesse momento, com as próprias em vigor, e guarda-as nos seus dados: um `/resume` continua com elas. Uma alteração feita noutra sessão só chega às sessões novas se tiver ido para as globais.

## O que ganha, e quando

Uma repetição das nossas próprias transcrições locais pôs um preço na regra antes de ela ser construída (o método e as tabelas estão em [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pt.md#compactação-num-limiar)):

- **A 50%** poupou 15.2% do custo das conversas principais no repositório que medimos, acrescentando 18 compactações e 24 minutos de espera em 60 dias; em todos os projetos da mesma máquina, 17.5%.
- **A 40%** poupou cerca de cinco pontos percentuais mais, mas com cerca de metade a mais de compactações e de espera (28 compactações em vez de 18). Abaixo de 40% a poupança quase não cresce.
- **Uma compactação paga-se depressa numa conversa longa.** Na nossa verificação em direto um pedido a 452k tokens custava cerca de $0.09 de leitura, e um na nova base de 78k cerca de $0.016. A compactação, cerca de $0.41, ficou paga após cerca de seis pedidos.

Compensa mais em conversas longas numa janela de 1M que continuam após a compactação. Compensa pouco ou nada numa conversa curta, numa sessão prestes a terminar, ou numa janela de 200k, onde a guarda a mantém desligada. E pode custar mais do que poupa onde o trabalho precisa dos detalhes acabados de discutir: uma longa linha de depuração, uma edição a meio em muitos ficheiros.

Os valores da repetição são um limite superior para o dinheiro: não vê os ficheiros lidos de novo após uma compactação, os detalhes perdidos, nem a qualidade das respostas. Onde isso pesa mais, desligue `Por si`: o painel passa então a dar só uma sugestão.

## A página do painel

Prima `t`, depois `Contexto`. A página, de cima para baixo:

| Linha | O que mostra |
|---|---|
| `Contexto` | A parte e os tokens face à janela (`~` enquanto for estimativa), `▲` e uma parte a amarelo a partir de 75% ou com a sugestão. Prima-a para compactar, após uma confirmação. Enquanto uma compactação espera ou corre: `‖ em fila`, depois `a compactar`. |
| `▲ compensa compactar` | Com a sugestão: quanto poupa por pedido compactar agora. |
| `Base` | O que um pedido levava logo após a última compactação, ou `medida no próximo pedido`. |
| `Próxima` | Onde está o ponto (`a partir de ~500.0k`); quando o contexto já o passou, o que vem no fim do turno; `a do próprio Claude Code, perto do limite` onde o ponto fica acima de 90%. |
| `Última compactação` | Há quanto tempo, fosse quem fosse que a iniciou. |
| `Definições` | Que definições valem: `Global` ou `Esta sessão`. |
| `Limiar`, `Por si`, `Som`, `Aviso` | As definições em vigor, cada uma com uma linha sobre ela. |

`h` abre a ajuda da página, que explica cada linha; `t` volta à página de otimizações.

## Riscos

- **Uma compactação retira detalhes.** O modelo pode voltar a ler ficheiros, perguntar de novo, e por vezes errar. O painel compacta por si por predefinição, e a sua ajuda diz o que isso custa; onde o trabalho precisa dos detalhes, desligue `Por si` para ter antes uma sugestão.
- **A espera.** Uma compactação demora cerca de 80 segundos. Começa no fim de um turno, e uma mensagem que escreva entretanto espera na fila.
- **A sugestão podia tornar-se insistente** se viesse com frequência. A guarda acima da base e o intervalo de 10 minutos tornam-na rara, e vem uma vez por ciclo.
- **O Claude Code pode mudar a sua própria compactação.** O teto de 90% e a medição da base não dependem de como ele compacta.

## O que não faz

- **Vários níveis fixos.** A guarda acima da última base substitui-os, em qualquer janela.
- **Compactar subagentes.** Só a conversa principal.
- **Compactar durante um turno.** Só no fim de um turno.
- **Mudar as definições ou as variáveis de ambiente do Claude Code.** As opções próprias são do mod, em `/config`.
- **Compactar em inatividade.** O Claude Code fá-lo ele próprio, após cerca de uma hora.

## Custo e dados

- **A página não custa nada.** Lê o uso que o Claude Code reporta para a sessão; nenhuma chamada ao modelo, nenhuma chamada de rede.
- **Uma compactação custa uma chamada de resumo**, corrida na sua sessão como se escrita: cerca de $0.41 a 452k tokens no Claude Opus 5.5 na nossa verificação em direto (a preços da API).
- **O que guarda:** as opções globais nas definições de utilizador do Claude Code (`/config`), e os dois conjuntos de definições desta sessão nos dados da sessão, no armazém próprio do mod. Nenhum texto da conversa.
