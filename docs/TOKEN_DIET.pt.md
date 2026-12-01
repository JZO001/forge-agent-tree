# Dieta de tokens

> **Novo na 0.2.0.** Uma página no painel que mede o que cada pedido de um projeto leva sem usar, propõe omitir as ferramentas que o projeto nunca usa e assinala um agente que continua a esbarrar na mesma falha. Só lê ficheiros na sua máquina, não chama nenhum modelo e não custa tokens. Só altera algo quando prime um botão da sua página. As partes que ainda não estão construídas estão listadas em [O que ainda não faz](#o-que-ainda-não-faz).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Vídeo: a Dieta de tokens, 1 minuto e 34 segundos"></a><br>Um vídeo de 1:34, narrado em inglês.</p>

Cada pedido que o Claude Code envia leva mais do que a sua conversa: as descrições das suas ferramentas, a lista das ferramentas que pode carregar a pedido, as instruções dos servidores MCP, a lista de skills. Quase tudo isso está lá para o caso de ser preciso. Num dado projeto, muito disso nunca é.

A Dieta de tokens olha para o que as sessões de um projeto realmente usaram, compara-o com o que cada pedido leva e mostra a diferença, em tokens por pedido e como custo de uma semana. Onde a prova é forte, propõe omitir uma ferramenta ou um servidor MCP das sessões desse projeto.

Como medimos, e que outras formas de poupar tokens experimentámos, está em [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pt.md#dieta-de-tokens).

## Índice

- [Para onde vão os tokens](#para-onde-vão-os-tokens)
- [Primeiros passos](#primeiros-passos)
- [Ferramentas](#ferramentas)
  - [A medição](#a-medição)
  - [Quando uma ferramenta é proposta](#quando-uma-ferramenta-é-proposta)
  - [Omitir, manter, repor](#omitir-manter-repor)
  - [Se uma ferramenta omitida fizer falta](#se-uma-ferramenta-omitida-fizer-falta)
- [O sinal de ciclo](#o-sinal-de-ciclo)
- [As definições](#as-definições)
- [Vantagens e desvantagens](#vantagens-e-desvantagens)
- [A página do painel](#a-página-do-painel)
- [Prova das regras](#prova-das-regras)
- [Segurança](#segurança)
- [Custo e dados](#custo-e-dados)
- [Um exemplo](#um-exemplo)
- [O que ainda não faz](#o-que-ainda-não-faz)

## Para onde vão os tokens

- **Cada pedido leva as ferramentas da sessão.** A descrição de uma ferramenta integrada ou, para uma ferramenta carregada a pedido, uma linha na lista dessas ferramentas; o mesmo para as ferramentas de cada servidor MCP; as instruções dos servidores MCP; a lista de skills; as descrições dos agentes personalizados.
- **A cache de prompts torna isto barato, não gratuito.** Após o primeiro pedido de uma sessão, estas partes são lidas da cache a uma fração do preço de entrada. Continuam a ser pagas em cada pedido, e escritas de novo na cache sempre que uma sessão ou um agente começa, ou a cache expira. Cada subagente leva a sua própria cópia.
- **O painel nunca toca nas ferramentas de uma conversa em curso.** Mudar as ferramentas a meio de uma conversa quebraria a sua cache, o que custa mais do que poupa. Uma ferramenta omitida sai a partir da próxima sessão, ou da próxima compactação da conversa, quando a cache é reconstruída de qualquer modo.
- **Uma segunda fonte, menor, é um turno encravado:** um agente que corre o mesmo comando falhado vezes sem conta. O painel assinala-o, para que possa intervir. Não faz nada por si só.

## Primeiros passos

1. Abra a página de otimizações do painel com `t`. A sua linha **Dieta de tokens** mostra a parte sem uso, por exemplo `~2.4k sem uso por pedido ▸`.
2. Prima a linha para abrir a sua página. Mede de novo ao abrir; a primeira medição demora alguns segundos.
3. É tudo. A página mede uma vez por dia sozinha, pouco depois de um arranque interativo, e avisa quando algo merece um olhar: um `▲ 2 novas` amarelo na linha e um `▲` junto a `t` na árvore.

Um projeto novo mostra `ainda poucas sessões: 1 de 3` até estarem registadas três sessões interativas, e não propõe nada até haver a prova abaixo.

## Ferramentas

### A medição

- **O que a sessão carrega** vem do próprio Claude Code: a lista de ferramentas da sessão e a sua decomposição do contexto, ambas lidas localmente, sem qualquer pedido à API.
- **O que o projeto usou** vem das transcrições do próprio Claude Code deste projeto, nesta máquina: que ferramentas correram, na conversa principal e em cada subagente, que skills foram iniciadas, que tipos de agente.
- **Sem uso** é o que a sessão carrega e nenhuma das 30 sessões interativas mais recentes usou. A página mostra-o por grupo, as ferramentas e os servidores MCP um a um, os mais pesados primeiro:
  - **ferramentas integradas** e **servidores MCP** (um servidor só conta quando nenhuma das suas ferramentas correu): estes podem ser omitidos;
  - **instruções MCP**, **skills** e **tipos de agente**: só medidos, por agora.
- **O custo da semana** é a parte sem uso vezes os pedidos da conversa principal dos últimos sete dias, ao preço de leitura da cache, mais uma escrita na cache por sessão. Conta só a conversa principal, por isso é um mínimo, e a página di-lo (`≥ $1.20 por semana · estimativa`).
- Um tamanho que o Claude Code não discrimina é estimado a partir do nome da ferramenta e marcado com `~`.

### Quando uma ferramenta é proposta

Uma ferramenta só é proposta para omitir com prova forte:

- **desde o seu último uso, pelo menos 10 sessões interativas ao longo de pelo menos 14 dias** passaram sem ela;
- uma ferramenta rara mas cara de perder pede o triplo (`NotebookEdit`: 30 sessões ao longo de 42 dias);
- um servidor MCP é proposto inteiro, e só quando nenhuma das suas ferramentas correu.

A página guarda um pequeno registo de cada sessão que leu e do último dia de uso de cada ferramenta, durante 60 dias. Assim a prova pode abranger mais dias do que as 30 sessões que mede, e nenhuma transcrição é lida duas vezes. Numa instalação nova, a primeira proposta chega quando se juntaram 14 dias de histórico.

**Nunca propostas**, seja qual for a prova: a superfície de trabalho (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), as suas próprias ferramentas (`AskUserQuestion`, o modo de plano, a lista de tarefas, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) e a web (`WebFetch`, `WebSearch`). Uma ferramenta em falta nestas pioraria logo uma sessão.

### Omitir, manter, repor

Sob cada proposta:

- **`► omitir`** retira a ferramenta, ou todas as ferramentas do servidor MCP, das sessões deste projeto. Fica guardado para o projeto no próprio armazém do painel; nenhum ficheiro é escrito, nada muda no git.
- **`✕ manter`** mantém-na, e a página nunca mais a propõe. O seu `► omitir` fica, caso mude de ideias.
- **`► omitir todas`**, junto ao nome de um grupo, omite todas as propostas do grupo de uma vez.

O que está omitido aparece sob **Omitido**, com o que poupa por pedido, e um **`↺ repor`** sob cada um; **`↺ repor todas`** junto ao seu nome repõe-nos todos. Reposta, uma ferramenta volta e fica mantida a partir daí.

**Quando faz efeito:** a lista de ferramentas da sessão muda logo, um interruptor da página também. Uma conversa em curso mantém as ferramentas que já declarou até à sua próxima compactação, para que a sua cache aguente; uma ferramenta que só listou sai da lista com uma breve nota ao modelo. Uma sessão nova começa sem elas.

### Se uma ferramenta omitida fizer falta

A sessão já não a oferece, e uma chamada sua é recusada com um motivo. Abra a página e prima `↺ repor`: a próxima sessão volta a tê-la. Desligar **Omitir ferramentas**, ou toda a Dieta de tokens, repõe todas as ferramentas de uma vez. O mesmo acontece ao desligar o mod ou ao removê-lo: o que ele omitiu só vive enquanto corre.

## O sinal de ciclo

- **O que conta:** as últimas 40 chamadas de ferramenta de cada agente, também da conversa principal. Uma falha é uma chamada que terminou em erro, pela sua primeira linha reveladora, com caminhos, números e endereços mascarados, para que a mesma falha seja reconhecida.
- **O que não é falha:** uma permissão que recusou, uma interrupção (Esc) e uma pesquisa que não encontrou nada (`grep`, `rg`, `findstr`, `diff`, `test` sem saída).
- **`↻3`**, amarelo, junto ao nome de um agente: a mesma falha voltou três vezes nas suas últimas chamadas. A linha sob o nome di-lo por palavras: `mesmo erro 3×`.
- **`parece encravado`**: uma leitura mais estrita, quando a janela é longa, muitos ficheiros são editados vezes sem conta, as falhas são frequentes e uma boa parte delas repete-se.
- O sinal da conversa principal recomeça no seu próximo prompt.
- **Só observa.** Nunca pára um turno nem um agente, e não envia nenhuma mensagem. É um sinal para olhar a transcrição do agente e intervir.

## As definições

As três vêm ligadas por predefinição, e as três estão no topo da página da Dieta de tokens e em `/config`.

| Definição | Predefinição | O que faz |
|---|---|---|
| Dieta de tokens (`tokenDiet`) | ligado | A página toda: a medição, as propostas, o sinal de ciclo. Desligado: nada é lido nem medido. |
| Sinal de ciclo (`dietLoops`) | ligado | O `↻` junto a um agente. |
| Omitir ferramentas (`dietTools`) | ligado | As propostas e os seus botões, e o que está omitido. Desligado: nada é proposto nem omitido, e o que estava omitido volta. |

- **Desligue o sinal de ciclo** quando o seu trabalho repete de propósito um comando que falha, como uma longa sessão de depuração que corre o mesmo teste vezes sem conta.
- **Desligue Omitir ferramentas** quando a sua organização gere as ferramentas da sessão, ou quando preferir não as alterar de todo. A medição fica.
- **Desligue a Dieta de tokens** quando não quiser que o painel leia as suas transcrições de todo.

## Vantagens e desvantagens

| O que ganha | O que pode custar |
|---|---|
| Menos tokens em cada pedido, e em cada subagente, por ferramentas que um projeto nunca usa | Uma ferramenta omitida que uma tarefa posterior teria usado: a sessão recusa a sua chamada até a repor |
| Um número para o que a sessão carrega, por grupo, a partir do seu próprio trabalho | As transcrições são lidas na sua máquina (guardam-se nomes e contagens, nunca o texto do trabalho) |
| Um sinal quando um agente esbarra vezes sem conta na mesma parede | Um sinal onde repete uma falha de propósito (desligue-o) |
| Nenhuma chamada a modelo, nenhum token, nada alterado sem um toque | Uma primeira proposta só após duas semanas de histórico |

## A página do painel

<p align="center"><img src="hud-diet.gif" width="440" alt="A Dieta de tokens no Forge HUD: quatro propostas novas na página de otimizações, depois a sua página; um servidor e uma ferramenta são omitidos, e a ferramenta é reposta"></p>

- **A linha da página de otimizações:** `Dieta de tokens   ~2.4k sem uso por pedido ▸`; enquanto mede, um spinner; `▲ 2 novas` a amarelo para propostas que ainda não viu, e o seu `▸` pulsa quando nada mais na página pulsa.
- **A página da Dieta de tokens**, de cima para baixo:
  - os três interruptores, cada um com uma linha sobre ele;
  - **Ferramentas:** `Sem uso aqui` em tokens por pedido, a estimativa da semana, os grupos com as ferramentas e os servidores um a um, cada proposta com `► omitir   ✕ manter`, uma mantida com `mantém-se`, e `► omitir todas` junto a um grupo com propostas;
  - **Omitido**, com `↺ repor todas` junto a ele e `↺ repor` sob cada um;
  - **Medido em:** as sessões e os dias em que assenta, e quando mediu;
  - uma nota.
- **Na árvore:** `↻n` junto a um agente, e um `▲` junto a `t` enquanto há propostas novas à espera.
- **`h` na página** abre a sua ajuda, que explica cada linha, sinal e botão.

## Prova das regras

A aprendizagem da base de conhecimento pode agora dar a uma regra sobre um comando ou o ambiente um **detetor**, e a análise da base de conhecimento conta quantas vezes tais regras surgiram, se mantiveram ou foram contrariadas nas suas sessões. Uma regra que as sessões contrariaram há pouco é marcada com `▲` na página da base de conhecimento. Isto faz parte das ferramentas da base de conhecimento: ver [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pt.md#prova-das-regras).

## Segurança

O que a Dieta de tokens nunca faz:

- **chamar um modelo** nem gastar um token;
- **alterar algo sem um toque:** nunca omite uma ferramenta por si só;
- **tocar nas ferramentas de uma conversa em curso**, o que quebraria a sua cache;
- **escrever um ficheiro para as ferramentas**, nem tocar nas suas próprias regras de permissão, nem no git;
- **parar um turno ou um agente**, nem enviar uma mensagem a um;
- **omitir a superfície de trabalho, as suas próprias ferramentas ou a web.**

## Custo e dados

- **É gratuita.** Não chama nenhum modelo.
- **O que lê:** as transcrições do Claude Code do projeto em que está, em `~/.claude/projects/` (ou `CLAUDE_CONFIG_DIR`), só a parte nova de cada uma desde a última leitura; a lista de ferramentas da sessão e a decomposição do contexto, ambas locais.
- **O que guarda,** no próprio armazém do painel nesta máquina (`~/.claude/plugins/store/`): para cada uma das 30 sessões mais recentes, os nomes das ferramentas, skills e tipos de agente que usou e os seus pedidos por dia; o registo dos últimos 60 dias (o dia de cada sessão, o último dia de uso de cada ferramenta); a última medição; o que omitiu, manteve e viu. Nunca o texto do seu trabalho.
- **Nada sai da sua máquina.**
- **Para a remover:** desligue a Dieta de tokens; o que ela guarda é removido com o armazém do mod.

## Um exemplo

Na máquina onde foi construída, um projeto mediu isto na sua primeira execução em direto:

- sem uso, por pedido: **~15.6k tokens**: 21 ferramentas integradas (~3.6k), 15 servidores MCP (~2.1k), as instruções de 5 servidores MCP (~2.2k), 46 skills (~7.7k);
- o custo de uma semana, ao preço de leitura da cache, só da conversa principal: **pelo menos $13**;
- a medição leu 362 MB de transcrições em cerca de dois segundos.

Estes são números de uma máquina, dados como exemplo: os seus dependem das ferramentas, servidores MCP e skills que instalou, e de como trabalha. As medições por trás da Dieta de tokens estão em [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pt.md#dieta-de-tokens).

## O que ainda não faz

- **Omitir skills, instruções MCP ou tipos de agente:** só medidos.
- **Um som ou uma notificação para o sinal de ciclo**, e uma mensagem pronta para um agente encravado: a repetição das nossas próprias sessões encontrou poucos turnos encravados para os justificar, por isso só se construiu o sinal.
- **Factos do ambiente aprendidos com falhas** (por exemplo, um programa em falta e a forma que funciona): previsto, mas raro demais nas nossas próprias sessões para construir por agora.
- **Um modo automático** que omite uma ferramenta sem um toque: não previsto.
