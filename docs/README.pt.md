# Agent Tree // Forge

**Veja tudo. Controle cada agente. Gaste menos tokens.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#instalar)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#instalar)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#instalar)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#veja-o-em-ação)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#utilizar)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#como-se-comporta)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#veja-o-em-ação)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#utilizar)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#base-de-conhecimento)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#dieta-de-tokens)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*O seu centro de controlo para o Claude Code.*

Observabilidade em tempo real · Gestão interativa de agentes · Integração nativa no terminal

O **Agent Tree // Forge** é um mod (um plugin) para o [Claude Code](https://claude.com/claude-code) que acrescenta um painel lateral em direto ao seu terminal. O painel mostra tudo o que a sessão atual executa como uma só árvore: a conversa principal, cada subagente e execução de workflow, e as chamadas do advisor. Cada um traz o seu modelo, effort, estado, ferramenta atual e uso de contexto, sob um cabeçalho com o contexto da sessão, os limites de uso e o custo.

**Para que serve**

**Veja para onde vão os seus tokens. Depois, gaste menos.**

Numa sessão longa do Claude Code, cada pedido volta a pagar tudo o que leva: as instruções do projeto, a lista de ferramentas e a conversa inteira. O Agent Tree // Forge mostra para onde vai o dinheiro, e corta o que não é preciso.

| Funcionalidade | O que nos poupou | O seu preço |
|---|---|---|
| [Base de conhecimento](#base-de-conhecimento): um núcleo pequeno; o resto só é lido pela tarefa que precisa dele | **20% do custo** numa semana de trabalho real ($123 de $604) | as execuções das skills, quando as iniciar |
| [Compactação num limiar](#compactação-num-limiar): numa janela de 1M compacta por si aos 50% | **15–18% do custo das conversas principais** numa repetição de transcrições reais (um limite superior) | uma chamada de resumo (para nós cerca de $0.41, de 452k tokens para 17k) |
| [Dieta de tokens](#dieta-de-tokens): a um toque, omite o que o projeto nunca usa | **cerca de 4.8k tokens a menos em cada pedido**, para nós cerca de $9 por semana | nada: não chama nenhum modelo |

As três cortam partes diferentes de um pedido (as instruções, a conversa, a lista de ferramentas), por isso funcionam lado a lado, mas as suas percentagens referem-se a totais diferentes e não se somam. Os números vêm do nosso próprio trabalho, e os seus podem ser diferentes: é por isso que o otimizador da base de conhecimento calcula primeiro, a partir do trabalho do seu próprio projeto, se uma divisão compensa. Cada medição é pública, com o seu método, o seu custo e os seus erros: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pt.md).

**Veja e conduza**
- **O que o Claude faz, em direto:** cada agente, subagente e execução de workflow numa só árvore, com o seu modelo, effort, estado e a ferramenta que corre agora.
- **O uso num relance:** a janela de contexto, os limites de uso de 5 horas e de 7 dias com as suas horas de reinício, o custo estimado e as chamadas do advisor.
- **Conduzir a partir do painel:** mudar o modelo, o effort ou o advisor da sessão, escolher o que os novos subagentes recebem, passar um agente em curso para outro modelo, enviar uma mensagem a um agente, ou compactar a um toque.
- **Um agente encravado:** `↻3` junto a um agente quando a mesma falha voltou três vezes, para o ver antes que queime mais tokens.
- **Instruções do projeto sempre atuais:** skills que configuram, analisam e fazem crescer, a partir do próprio trabalho, a base de conhecimento que o Claude Code carrega em cada sessão.

**Onde e com quê**
- Claude Code 2.1.328 ou mais recente, na sua interface de terminal, em Windows, macOS ou Linux. Corre sobre a API de mods do Claude Code, que é de acesso antecipado e pode mudar entre versões.
- O painel ancora-se ao lado da conversa no modo de ecrã inteiro quando o terminal é suficientemente largo (cerca de 110 colunas); caso contrário, `/tree` abre-o (veja [O painel não aparece?](#o-painel-não-aparece-escreva-tree)).
- A sua interface fala 24 idiomas. Vem num aspeto sci-fi, o Forge HUD, ou num clássico, com sons e notificações opcionais.

Observa, e não altera nada a menos que escolha algo no painel (uma ferramenta que a Dieta de tokens omite também só a um toque seu). Não faz chamadas a modelos por si: as skills da base de conhecimento e o `/compact` correm na sua sessão quando as prime, quando o mod compacta no limiar (ligado por predefinição; um interruptor desliga-o) ou, com uma de duas opções que vêm desligadas, quando o mod inicia uma skill. A sua única chamada de rede é uma verificação diária da sua própria atualização, que pode desligar (veja [Atualizações](#atualizações) e [PRIVACY.md](../PRIVACY.md)).

---

## Índice

- [Novidades](#novidades)
- [Veja-o em ação](#veja-o-em-ação)
- [Instalar](#instalar)
  - [O painel não aparece? Escreva `/tree`](#o-painel-não-aparece-escreva-tree)
- [Como se comporta](#como-se-comporta)
- [Aspeto e som](#aspeto-e-som)
- [Notificações no Windows](#notificações-no-windows)
- [Utilizar](#utilizar)
- [Opções](#opções)
  - [Global ou só esta sessão](#global-ou-só-esta-sessão)
- [Atualizações](#atualizações)
- [Base de conhecimento](#base-de-conhecimento)
- [Dieta de tokens](#dieta-de-tokens)
- [Compactação num limiar](#compactação-num-limiar)
- [Otimização de tokens](#otimização-de-tokens)
- [Desenvolver](#desenvolver)
- [Palavras-chave](#palavras-chave)
- [Apoie o projeto](#apoie-o-projeto)
- [Licença](#licença)

---

## Novidades

O que mudou em cada versão, a mais recente primeiro, está em [RELEASE_NOTES.md](RELEASE_NOTES.pt.md). Os guias das skills da base de conhecimento, da Dieta de tokens e da página do contexto estão também em [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pt.md), [TOKEN_DIET.md](TOKEN_DIET.pt.md), [CONTEXT.md](CONTEXT.pt.md), e como medimos o que poupam, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pt.md).

## Veja-o em ação

**Vídeo.** Um vídeo curto, narrado em inglês, mostra a árvore de agentes a trabalhar. Clique na imagem para o ver no YouTube. A base de conhecimento, a Dieta de tokens e a página do contexto têm cada uma um vídeo na sua própria secção, mais abaixo.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Vídeo: a árvore de agentes, 1 minuto e 24 segundos"></a></p>

**A árvore** (1:24). Todos os agentes numa só árvore, o cabeçalho, um agente à espera de aprovação ou preso numa falha, o controlo a partir do painel, uma execução de workflow.

<p align="center"><img src="hud-working.gif" width="588" alt="O Forge HUD enquanto o Claude trabalha: o cabeçalho com o modelo, o contexto, os limites e o advisor; a árvore de agentes com um cometa a descer pelas suas linhas; o registo a escrever a sua linha mais recente"></p>

**Enquanto o Claude trabalha.** O cabeçalho resume a sessão: o modelo e o effort, o enchimento do contexto, os limites de uso e o advisor. Sob ele, cada agente é uma linha com o seu modelo, a sua ferramenta atual e o seu uso de contexto, e um cometa desce pelas linhas da árvore. Um agente que continua a esbarrar na mesma falha recebe um `↻` amarelo e a contagem (aqui o explorador, `↻4 · mesmo erro 4×`). O registo, no fundo, escreve o que acabou de acontecer.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Um painel de escolha a desdobrar-se sob o cabeçalho: o modelo da sessão, o que está em uso aceso"><br><b>Painéis de escolha.</b> Um <code>▾</code> abre um painel sob o cabeçalho: o modelo, o effort ou o advisor da sessão, ou o que os novos subagentes recebem. Escolher um corre o mesmo comando que escreveria (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), e o cabeçalho mostra-o pendente até fazer efeito.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="O painel de mensagem no fundo do painel: uma linha de effort e uma mensagem a ser escrita para um agente"><br><b>Uma mensagem a um agente.</b> O <code>✎</code> na linha de um agente abre um painel de mensagem no fundo do painel. Um agente em curso lê a mensagem no seu passo seguinte, e um terminado é retomado com ela, ao effort escolhido acima do campo.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Uma execução de workflow como uma linha, com os seus agentes por baixo e uma barra de esquadra com os seus estados"><br><b>Execuções de workflow.</b> Uma execução de workflow é uma linha: o seu nome, os seus agentes contados por estado, o seu tempo, e uma barra de esquadra com os seus estados. Os seus agentes em trabalho penduram-se sob ela, e um toque na linha mostra-os a todos.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Uma árvore vazia com um radar a varrer ao lado das palavras Ainda sem subagentes"><br><b>Uma árvore vazia.</b> Até o primeiro subagente começar, um radar varre ao lado de “Ainda sem subagentes.” O cabeçalho e o registo funcionam como sempre.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="A página da base de conhecimento: o que cada sessão carrega, o veredito da última análise, os botões das skills e as opções; uma análise rápida espera pelo turno, corre, e o veredito passa a deixar assim"><br><b>A página da base de conhecimento.</b> <code>t</code>, depois <code>Base de conhecimento</code>: o que cada sessão carrega, o veredito da última análise e o que mudou, com um botão para cada skill. Aqui <code>► rápida</code> espera que o turno do Claude termine, corre, e o seu veredito passa de “arrumar à mão” a “deixar assim”.</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="A Dieta de tokens: quatro propostas novas na página de otimizações, depois a sua página; um servidor e uma ferramenta são omitidos, e a ferramenta é reposta"><br><b>A Dieta de tokens.</b> <code>t</code>, depois <code>Dieta de tokens</code>: o que cada pedido leva e o projeto nunca usa. Aqui a página de otimizações mostra <code>▲ 4 novas</code>; na página um servidor MCP e uma ferramenta integrada são omitidos com <code>► omitir</code>, e a ferramenta é reposta com <code>↺ repor</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="A sequência de arranque: o título escreve-se, os sistemas reportam OK, depois o painel desenha-se"><br><b>O arranque.</b> Na primeira vez que o painel abre, o Forge HUD arranca: o título escreve-se, os sistemas reportam, depois o painel desenha-se. A opção Movimento, ou a definição de movimento reduzido do Claude Code, imobiliza este e todos os outros efeitos.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Instalar

A partir de um terminal:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Dentro de uma sessão:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### O painel não aparece? Escreva `/tree`

O painel só abre sozinho quando uma sessão começa, no modo de ecrã inteiro do Claude Code, num terminal com cerca de 110 colunas de largura ou mais. Em qualquer outro lado nada aparece ao início, e isso é esperado:

- **Escreva `/tree` no prompt.** Abre o painel: ao lado da conversa num terminal largo em ecrã inteiro, senão em linha acima do prompt. `/tree close` fecha-o, e `/tree` traz-o de volta.
- **Acabou de o instalar dentro de uma sessão em curso?** Corra `/reload-plugins` ou reinicie o Claude Code primeiro, para o mod carregar.
- **Sem comando `/tree`?** Se outro plugin já usa o nome, o comando do mod é `/forge-tree`.
- **Abrir ao iniciar** (uma opção, ligada por predefinição; `o` no painel, ou `/config`) decide se abre sozinho de todo.

## Como se comporta

O mod observa. Só altera algo quando o escolhe no painel:
- o modelo, o effort ou o advisor da sessão (corre `/model`, `/effort` ou `/advisor` por si, como se escritos);
- o modelo e o effort que os novos subagentes recebem, para a sessão;
- o modelo de um subagente em curso, a partir do seu pedido seguinte;
- uma mensagem que envia a um agente a partir do painel, e o effort com que vai;
- as próprias opções do mod, na sua página de opções (como o `/config` as define);
- uma compactação da conversa, depois de a confirmar no seu painel (corre `/compact`, como se escrito; um turno em curso retém-na até ao seu fim);
- uma compactação no limiar que definir, com o seu interruptor `Por si` ligado (ligado por predefinição; desligado, vem uma sugestão em vez dela; veja [Compactação num limiar](#compactação-num-limiar));
- uma skill da base de conhecimento, a partir do `►` da sua página (corre a skill, como se escrita);
- as duas definições da política da base de conhecimento de um projeto (`AI/README.md`): o modo de aprendizagem e os limites de tamanho, cada uma com uma cópia de segurança primeiro.

Só três opções deixam o mod iniciar algo por si: duas uma skill da base de conhecimento, ambas desligadas por predefinição (veja [Base de conhecimento](#base-de-conhecimento)), e a terceira uma compactação, ligada por predefinição (veja [Compactação num limiar](#compactação-num-limiar)). Todos os outros hooks passam o seu evento sem alteração, e o mesmo faz uma falha do mod.

## Aspeto e som

Vem num aspeto sci-fi, o **Forge HUD**: uma barra de título com uma lâmpada de estado, carris com etiquetas entre os grupos, barras LED, a sessão principal como um núcleo violeta na raiz da árvore, painéis em cantos de colchete, uma paleta néon e uma placa azul-marinho num tema escuro. E mexe-se: um cometa desce por cada linha da árvore, o núcleo bate enquanto o Claude trabalha, as novas linhas do registo escrevem-se sozinhas, o nome de um agente novo materializa-se, um terminado pisca, um falhado tem uma avaria, os painéis desdobram-se, uma linha de varrimento passa, um radar varre uma árvore vazia, e o painel arranca na primeira vez que abre. O aspeto clássico está a uma opção de distância, e a opção Movimento imobiliza tudo isto. Pode também tocar **sons sci-fi** para o que acontece: uma chamada ao advisor, um agente a iniciar, a terminar, a falhar ou a esperar, o fim de um turno, um alerta vermelho, o contexto a atingir o limiar de compactação, o painel a ligar-se. Vêm ligados por predefinição, exceto o da chamada ao advisor e o do arranque de um agente novo; cada um tem o seu interruptor.

Envia também **notificações** pelo próprio canal de notificações do Claude Code, para que o alcancem também longe do terminal: quando um agente espera por si, um agente ou uma execução de workflow falha, uma execução de workflow termina, a resposta principal ao seu prompt está pronta (não quando a parou com Esc, nem para um turno que uma tarefa em segundo plano despertou), ou um alerta vermelho sobe. Um tipo chega no máximo a cada 10 segundos (a definição Intervalo na página de notificações: desligado, 5, 10, 20, 30 ou 60 segundos); o que chega entretanto é fundido na seguinte. Na aplicação de ambiente de trabalho do Claude, uma notificação só aparece se não tiver voltado à sessão em 20 segundos (ou o intervalo, onde este for mais curto); um terminal mostra-a logo, como o seu canal de notificações permitir. Onde o Claude Code não tem canal no terminal (o Windows Terminal, por exemplo), no Windows o mod mostra-a ele próprio como uma notificação do Windows (veja [Notificações no Windows](#notificações-no-windows)). Vêm ligadas por predefinição, e cada uma tem o seu interruptor; a página de notificações mostra o que resultou da última.

## Notificações no Windows

O Claude Code envia uma notificação pelo canal que as suas definições indicam (`/config` → Notificações). Deixado em `auto`, esse canal não encontra nada no Windows Terminal, por isso por si só nenhuma notificação apareceria aí. Nesse caso o mod mostra ele próprio as suas notificações:

- **Como uma notificação do Windows**, através do Windows PowerShell, que vem com o Windows 10 e 11 (sem módulo a instalar). O Windows lista-a sob **Windows PowerShell**, com o título `Agent Tree // Forge`.
- **Em silêncio**, pois os próprios sons do mod falam por ela (com Som ligado).
- **Uma por tipo** no centro de notificações: uma mais nova substitui a mais antiga, para que não se acumulem.
- **De imediato**: um terminal não tem um "só quando está ausente", por isso com os interruptores predefinidos o fim de cada resposta principal traz também uma. Qualquer evento pode ser desligado na página de notificações (`o`, depois `Eventos de notificação`).
- **Só onde o Claude Code não tem canal**: nunca quando desligou as notificações no Claude Code, nem quando aí escolheu um canal, como o sinal sonoro do terminal.
- **O Windows decide se o aviso aparece**: em Não incomodar, ou com as notificações desligadas para o Windows PowerShell, só chega ao centro de notificações.

A página de notificações mostra o que resultou da última sob o seu título (`última vez: ✓ enviada como notificação do Windows`, ou por que nada foi mostrado), e o `►` aí envia agora um teste de qualquer evento.

## Utilizar

- No modo de ecrã inteiro, o painel abre ao lado da conversa quando uma sessão começa, se o terminal for suficientemente largo (cerca de 110 colunas ou mais).
- Caso contrário, ou depois de o fechar, abra-o com `/tree`. Feche-o com `/tree close`.
- Prima `ctrl+x tab` para focar o painel. Depois:
  - `↑` / `↓` movem entre os botões do painel (a linha de um agente tem dois ou três: a linha, `✎`, e o modelo de um agente em curso).
  - `Enter` ou um clique abre a transcrição de um agente na vista principal.
  - A linha `main` volta à conversa.
  - `f` mostra ou esconde os agentes concluídos.
  - `l` mostra ou esconde o registo. Tanto `f` como `l` são lembrados para as sessões seguintes.
  - `o` abre a página de opções: cada opção do mod, alternada ou passo a passo com um toque (`on`/`off`, `− 5 +`), e o idioma. As escolhas vão para as definições do Claude Code, como o `/config` as guarda, para cada sessão. A sua linha `Eventos sonoros ▸` abre a página de sons: cada som com `►` para o ouvir agora e o seu próprio interruptor. A sua linha `Eventos de notificação ▸` abre a página de notificações: cada notificação com `►` para enviar um teste agora (um aviso diz se saiu, e por que canal) e o seu próprio interruptor.
  - `t` abre a página de otimizações, uma linha por cada forma de gastar menos tokens. `Base de conhecimento` abre a página da base de conhecimento (veja [Base de conhecimento](#base-de-conhecimento)), e `Contexto` a página do contexto: compactar agora, e o limiar em que o painel diz que compactar compensa (veja [Compactação num limiar](#compactação-num-limiar)). Um `▲` amarelo junto a `t` diz que uma delas precisa de um olhar.
  - `h` abre a legenda; diz também como fechar o painel (`/tree close`) e abri-lo de novo (`/tree`). Numa página (opções, sons, notificações, otimizações, base de conhecimento, contexto), `h` abre a ajuda própria dessa página, que explica cada uma das suas linhas e botões.
  - Uma ajuda ou página mais alta do que o painel pagina: `j` desce uma página, `k` sobe uma, e a linha `▲  ▼  9–16 / 34` acima das teclas faz o mesmo. Nada fica de fora.
  - Nas páginas, o que se pode premir é ciano: `►` corre algo agora, `●` marca o valor em uso, e `○` outro que um toque escolhe.
- `▾Opus 5.5 · ▾xhigh` na segunda linha: prima o modelo ou o effort para escolher outro num painel sob o cabeçalho. O painel corre `/model` ou `/effort` por si, por isso o Claude Code guarda também a escolha como predefinição para as sessões novas, como faz quando os escreve. Até fazer efeito, a linha mostra-o pendente (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: prima-o para escolher o advisor (Fable, Opus, Sonnet) ou desligá-lo; o painel corre `/advisor` por si.
- `▾47%` na linha do contexto: prima-o para compactar a conversa. Um painel sob o cabeçalho diz o que a compactação lê e pede-lhe que confirme (`► compactar agora`); o painel corre então `/compact` por si. Enquanto o Claude trabalha, espera pelo fim do turno (`‖ em fila`), depois a linha diz `a compactar`. Onde o contexto atingiu o limiar de compactação, o `▾` pulsa (veja [Compactação num limiar](#compactação-num-limiar)).
- `agentes  modelo: ▾auto   effort: ▾auto`: o que os novos subagentes recebem, só nesta sessão. Um modelo escolhido aqui aplica-se mesmo onde o Claude pede outro (não a forks, execuções retomadas nem agentes de workflow). Um effort escolhido aqui acompanha cada pedido dos subagentes que começarem depois; os agentes já a trabalhar mantêm o seu. Um `/resume` traz de volta a escolha da sessão.
- `▾Haiku 5.5 · low` na linha de um subagente em curso: prima o modelo para passar esse agente para outro a partir do seu pedido seguinte (`auto` devolve-lhe o seu próprio). Um modelo novo volta a ler o contexto do agente ao seu próprio preço. O resto da linha continua a abrir a transcrição do agente. O effort de um agente em curso não pode ser mudado: o Claude Code mantém o nível com que a sua execução começou.
- `✎` na linha de um agente: escreva a esse agente uma mensagem. Abre-se um painel com moldura no fundo do painel, com o effort com que a enviar (`auto` mantém o do agente), e sob ele um campo de três linhas que se desloca (`↑` / `↓` movem-se nele); `Enter` envia, `Shift+Enter` inicia uma linha nova, `×` fecha. Um agente em curso lê-a no seu pedido seguinte; um terminado é retomado com ela. O registo anota cada mensagem enviada; uma que não foi entregue mantém o painel aberto e diz porquê. O que escreveu é guardado enquanto o painel está fechado.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` é uma execução de workflow: uma linha para a execução inteira, com o seu nome, quando começou (onde há espaço), quantos agentes iniciou e como estão, e o seu tempo. Sob ela estão os agentes a trabalhar, em espera ou falhados; os concluídos só são contados. Prima a linha para mostrar todos os seus agentes, e de novo para os dobrar (`f` mostra os de todas as execuções). A descrição do script do workflow está na linha abaixo. O registo anota quando uma execução começa e como termina, não cada um dos seus agentes. Os agentes de uma execução não aceitam mensagem nem mudança de modelo: num teste, uma mensagem enviada a um não chegou ao workflow mas iniciou depois uma segunda execução desse agente.
- `+ n mais` no fundo da árvore, onde o painel não consegue conter todos os agentes: prima-o para percorrer a árvore inteira, uma linha por agente, com o cabeçalho e as teclas a ficarem no sítio. `▲` e `▼` viram a página (cada página mantém a última linha da anterior), `×` volta. Quando tudo volta a caber (um painel mais alto, agentes a terminar), o painel volta sozinho.
- `▾en` no fim da linha de topo é o idioma do painel. Prima-o (um clique, ou `ctrl+x tab`, as setas e `Enter`) e escolha um de 24 no painel que se abre sob o cabeçalho: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. A escolha é guardada para todas as sessões. Até escolher, o painel segue a definição `language` do Claude Code, depois o idioma de apresentação do sistema, senão inglês.

| Sinal | Significado |
|---|---|
| `⠹` | a correr (o spinner é desenhado na cor do modelo) |
| `✓` | feito (verde) |
| `✗` | falhou |
| `■` | parado (amarelo) |
| `◌` | a iniciar (na cor do modelo) |
| `‖` | em espera |
| `○` | inativo (na cor do modelo) |
| `◆` | chamada ao advisor (uma ferramenta do lado do servidor; o Claude decide quando a chamar). Mesmo sob a linha do contexto, o bloco do advisor mostra o seu modelo, quantas chamadas fizeram a sessão principal e os agentes, a última chamada (quem, há quanto tempo, quanto durou) e a duração média das chamadas |
| `◆2` | junto a um agente: consultou o advisor duas vezes |
| `ctx` | parte da janela de contexto como tempo, a escala do token-weather: ☀ <25% amarelo, ☁ <50% ciano, ☂ <75% azul, ☇ <90% magenta, ↯ 90%+ vermelho |
| `643.6k / 1M` | a linha do contexto: tokens em uso sobre a janela, como a faixa do token-weather os escreve |
| `▾47%` | a parte do contexto; prima-o para compactar a conversa (corre `/compact` depois de confirmar); pulsa onde compactar compensa (a sugestão da compactação) |
| `‖ em fila` / `a compactar` | uma compactação que pediu, à espera do fim do turno, depois a correr; uma skill da base de conhecimento mostra `‖ em fila`, depois um spinner, do mesmo modo |
| `▲ +23.7k` / `▼` | como o contexto cresceu ou diminuiu no último turno principal (uma compactação diminui-o) |
| `~` | a parte do contexto é uma estimativa local: logo após um arranque, um `/resume`, um `/clear` ou uma compactação, até a primeira resposta a medir |
| `≈$` | estimativa de custo do lado do cliente, não a fatura |
| `sessão` / `tudo` | o uso do plano, uma linha por janela (as 5 horas da sessão; a da semana, que conta o uso de todos os modelos): uma barra e a parte usada (verde, amarelo a partir de 60%, vermelho a partir de 90%; ambos são opções), depois quando reinicia, a hora local (outro dia pelo seu nome: `sexta 18:12`) e quanto falta (`reinicia 16:24 · em 2h12min`). Os painéis estreitos chamam-lhes `5h` e `7d`. As linhas aparecem quando uma resposta reportou os limites, e só numa subscrição; desde o início de uma sessão mostram-se os últimos conhecidos, marcados com `~` (janelas já reiniciadas omitidas), até uma resposta os confirmar. Um /resume ou /clear mantém-nos: são da conta, não da sessão |
| `▾en` | o idioma do painel; prima-o para escolher um de 24 |
| `▾Opus 5.5` / `▾xhigh` | o modelo e o effort da sessão; prima para os mudar (corre `/model` / `/effort`) |
| `→ Sonnet` | um modelo ou effort que o painel pediu, até fazer efeito |
| `◆ ▾Fable 5.2` | o advisor; prima para o mudar ou desligar (corre `/advisor`) |
| `agentes ▾auto` | o que os novos subagentes recebem, nesta sessão: o seu modelo e effort |
| `▾Haiku 5.5` | na linha de um agente em curso: mudar o seu modelo a partir do seu pedido seguinte |
| `▾→Sonnet` | uma mudança para um agente em curso, até um pedido ter ido com ela |
| `✎` | junto ao modelo de um agente: enviar-lhe uma mensagem (um terminado retoma) |
| `▣` | uma execução de workflow, os seus agentes sob ela, na cor de linha da árvore (vermelha quando falhou); prima para mostrar todos os seus agentes |
| `× 6  4✓ 1⠹ 1✗` | os agentes de uma execução de workflow: quantos iniciou, depois quantos estão feitos (verde), a trabalhar (a cor do modelo), falhados (vermelho); em espera `‖` e parados `■` a amarelo |
| `▲  ▼  9–16 / 34  ×` | a árvore inteira uma página de cada vez, após premir `+ n mais`: virar a página, que linhas se mostram de quantas, voltar |
| `▲  ▼  9–16 / 34` | uma ajuda ou página mais alta do que o painel; `j` e `k` viram a página também |
| `►` | numa página: corre algo agora (uma skill, um som, uma notificação de teste, uma compactação) |
| `●` / `○` | numa página: o valor em uso / outro, que um toque escolhe |
| `▲` junto a `t` | uma das páginas de otimizações precisa de um olhar: a base de conhecimento (um limite de tamanho ultrapassado, um veredito que pede trabalho, uma compactação de onde aprender), a Dieta de tokens (propostas novas) ou o contexto (a sugestão da compactação) |
| `↻3` junto a um agente | a mesma falha voltou 3 vezes nas suas últimas chamadas (o sinal de ciclo da Dieta de tokens; só observa) |
| `· high` | effort, junto ao modelo da sessão e de cada agente: low, med, high, xhigh, max (painel estreito: lo, md, hi, xh, mx) |

## Opções

Definem-se na página de opções do painel (`o`) ou a partir de `/config`; ambos as guardam do mesmo modo. São **globais**: o Claude Code guarda-as nas suas definições de utilizador (`~/.claude/settings.json`, sob `pluginConfigs`), para cada sessão e cada projeto. Uma cópia executada com `--plugin-dir` guarda as suas próprias (`forge-agent-tree@inline`), à parte de uma instalada.

| Opção | Predefinição | |
|---|---|---|
| Abrir ao iniciar | ligada | Abrir o painel quando uma sessão interativa começa |
| Forge HUD | ligada | O aspeto sci-fi; desligada: o aspeto clássico. Num tema claro ou ANSI mantém as cores nomeadas do Claude Code e não desenha placa |
| Movimento | ligada | O spinner enquanto o Claude trabalha; uma luz a correr ao longo das barras de três células ou mais, e um pulso por cada linha da árvore, também em repouso. A definição de movimento reduzido do Claude Code desliga-o também |
| Largura | 56 | Colunas que o painel ancorado pede; uma largura arrastada à mão prevalece |
| Linhas do registo | 5 | Quantas linhas do registo o painel mostra (0 a 20; a vista estreita no máximo uma); 0 esconde o registo |
| Limites: amarelo desde | 60 | A parte (%) a partir da qual a barra da sessão ou de todos os modelos fica amarela, e a lâmpada do HUD mostra ATENÇÃO |
| Limites: vermelho desde | 90 | A parte (%) a partir da qual fica vermelha, e a lâmpada mostra CRÍTICO; acima da amarela |
| Som | ligada | Todos os sons do painel de uma vez; cada evento tem o seu próprio interruptor na página de sons: agente concluído, agente falhado, agente à espera, vez concluída, alerta vermelho, compactação e arranque estão ligados, chamada ao advisor e agente lançado estão desligados. O macOS toca-os ele próprio, o Windows através do PowerShell, o Linux através de `paplay` ou `aplay` |
| Notificações | ligada | Todas as notificações de uma vez, pelo canal de notificações do Claude Code (`/config`); cada evento tem o seu próprio interruptor na página de notificações, todos ligados: agente à espera, falha, workflow concluído, vez concluída, alerta vermelho; e o Intervalo aí, 10 segundos por predefinição, é com que frequência no máximo vem um tipo. O texto nomeia o agente, a execução de workflow ou o início do seu prompt. No Windows, onde o Claude Code não tem canal no terminal, o mod mostra-a como uma notificação do Windows através do PowerShell (veja [Notificações no Windows](#notificações-no-windows)) |
| Linha acima do prompt | ligada | Enquanto o painel está fechado, uma linha acima do prompt lê-se como a do token-weather, com a barra de contexto própria do painel onde o token-weather desenha o seu gráfico, e os agentes em trabalho a seguir: `☁ Nublado  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k último turno  ⠹ 2 a correr · 1 em espera`. Onde a linha do próprio token-weather também está, esta guarda só os agentes em trabalho |
| Atualização automática | ligada | Uma vez por dia, uma cópia instalada a partir do marketplace verifica no GitHub se há uma versão mais recente e instala-a (veja [Atualizações](#atualizações)) |
| Base de conhecimento: análise com | script | Como a análise da base de conhecimento conta quando a sua página a inicia: `script` (Node; exato, menos tokens) ou `model` (sem Node; mais tokens, menos exato). `off` não mostra números ao vivo na página, só os do último relatório, e nenhuma automação (veja [Base de conhecimento](#base-de-conhecimento)) |
| Base de conhecimento: automação | ligada | Volta a contar os números da página da base de conhecimento num arranque, após um turno que editou um ficheiro da base de conhecimento, e no seu temporizador; um problema põe um `▲` amarelo junto a `t`. Só lê ficheiros e não custa tokens |
| Base de conhecimento: temporizador | 10 | Com a automação ligada, conta também a cada tantos minutos (0, 5, 10 ou 30), para que uma edição feita noutro editor também apareça |
| Base de conhecimento: analisa sozinho | desligada | Com a automação ligada, perante um problema novo o mod inicia a análise rápida por si, uma vez por cada estado da base de conhecimento, quando o Claude está inativo. Custa tokens |
| Base de conhecimento: aprende sozinho após uma compactação | desligada | Depois de a conversa ser compactada, o mod inicia a aprendizagem por si no fim do turno, uma vez por compactação. Custa tokens |
| Dieta de tokens | ligada | Mede o que cada pedido leva e este projeto nunca usa, a partir das transcrições locais do projeto; sem tokens (veja [Dieta de tokens](#dieta-de-tokens)) |
| Dieta de tokens: sinal de ciclo | ligada | `↻n` junto a um agente quando a mesma falha voltou n vezes nas suas últimas 40 chamadas; só observa |
| Dieta de tokens: omitir ferramentas | ligada | Propõe as ferramentas e servidores MCP que o projeto nunca usou; `► omitir` retira um das sessões deste projeto, `↺ repor` devolve-o. Desligada: nada proposto nem omitido |
| Compactação: limiar | 50 | No fim de um turno, a partir desta parte (%) da janela de contexto, o painel diz que compactar compensa: o `▾` do cabeçalho pulsa, um som e um aviso uma vez. De 20 a 90 em passos de 5, ou desligado; nunca antes de o contexto ter crescido 200k tokens acima da última base (veja [Compactação num limiar](#compactação-num-limiar)) |
| Compactação: por si | ligada | No limiar, o mod corre `/compact` ele próprio no fim do turno, em vez da sugestão; nunca enquanto um subagente ou uma execução de workflow trabalha. Custa uma chamada de resumo, e perdem-se detalhes |
| Compactação: aviso | ligada | O aviso da sugestão, uma vez por ciclo; nenhum enquanto o mod compacta por si. O seu som está na página de sons (`Compactação`) |

### Global ou só esta sessão

O que o painel define, e quanto dura:

| Guardado | O quê | Onde |
|---|---|---|
| **Global**, todas as sessões | as opções acima | As definições de utilizador do Claude Code (`pluginConfigs`) |
| | o idioma do painel (`▾en`) | o armazém próprio do mod |
| | o modelo (`▾Opus 5.5`), o effort (`▾xhigh`) e o advisor (`◆ ▾Fable`) da sessão | As definições do Claude Code: o painel corre `/model`, `/effort` e `/advisor`, que os guardam como predefinições para as sessões novas |
| | se os agentes concluídos (`f`) e o registo (`l`) se mostram | o armazém próprio do mod |
| | quando correu a última verificação de atualização (uma vez por dia, veja [Atualizações](#atualizações)) | o armazém próprio do mod |
| **Este projeto** | o modo de aprendizagem e os limites de tamanho da base de conhecimento | a política do projeto, `AI/README.md`, que a página da base de conhecimento altera (com uma cópia de segurança em `AI/.kb/`); todos os que trabalham no projeto a partilham depois de ser submetida |
| | que estado da base de conhecimento o mod analisou por si (Base de conhecimento: analisa sozinho) | o armazém próprio do mod, por pasta do projeto |
| | a medição da Dieta de tokens, as ferramentas que omitiu ou manteve | o armazém próprio do mod, por pasta do projeto |
| **Só esta sessão** | o modelo e o effort que os novos subagentes recebem (`agentes  modelo: ▾auto   effort: ▾auto`) | o armazém próprio do mod, por sessão: um `/resume` traz-os de volta, uma sessão nova começa em `auto` |
| | um subagente em curso mudado para outro modelo | esse agente, enquanto corre |
| | o effort enviado com uma mensagem a um subagente | os pedidos seguintes desse agente |
| | as definições da compactação, onde `Esta sessão` vale na página do contexto (a predefinição) | os dados da sessão: um `/resume` trá-las de volta; uma sessão nova começa com uma cópia das globais |
| | as execuções de workflow abertas ou dobradas, a vista mostrada (árvore, uma ajuda, uma página) | até a sessão terminar |

## Atualizações

O Claude Code só atualiza plugins de um marketplace onde esse marketplace tem a atualização automática ligada, e para os marketplaces que não os oficiais está desligada. Por isso o mod verifica por si:

- **Quando:** uma vez por dia, quando uma sessão interativa começa; nunca atrasa o arranque.
- **Como:**
  1. `claude plugin list --json` diz-lhe a versão instalada, e se veio de um marketplace. Uma cópia executada a partir de uma pasta (`--plugin-dir`) nunca é atualizada.
  2. Um pedido lê a versão no `plugin.json` do repositório no GitHub.
  3. Só quando essa é mais alta corre `claude plugin update forge-agent-tree@<marketplace>`.
- **Depois:** um aviso diz que a versão nova está instalada; `/reload-plugins` ou um reinício carrega-a. Se a atualização falha, o aviso dá o comando a correr à mão, e essa versão não é tentada de novo.
- **Desligada:** a opção Atualização automática (a página de opções, ou `/config`), ou qualquer destas definida: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Privacidade:** o que a verificação envia e a quem está em [PRIVACY.md](../PRIVACY.md).

A atualização automática do próprio Claude Code pode também ser ligada para este marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → ativar a atualização automática.

## Base de conhecimento

O Claude Code carrega o ficheiro de instruções de um projeto (`CLAUDE.md`, e o que ele importa) em cada sessão e em cada agente que inicia. O mod traz quatro skills que o mantêm pequeno e atual:

- **`forge-kb-init`** configura um pequeno núcleo (`AGENTS.md`) com um mapa de ficheiros temáticos, que uma tarefa só lê quando precisa deles, uma política e uma regra de aprendizagem. Faz algumas perguntas, propõe os ficheiros e só os escreve depois de os aprovar. Nunca sobrescreve.
- **`forge-kb-check`** analisa o tamanho, as repetições, o texto desatualizado, as contradições e as referências mortas, e diz se deve deixar assim, arrumar ou dividir. Só lê.
- **`forge-kb-learn`** guarda o que uma sessão ensinou, por um critério estrito e com provas. Escreve sozinha e regista-o, ou propõe primeiro, como a política do projeto diz.
- **`forge-kb-optimize`** divide o núcleo onde compensa: primeiro estima, a partir das tarefas recentes do próprio projeto, o que sai do núcleo face ao que as tarefas voltariam a ler, e move o texto palavra por palavra só onde o balanço compensa. Também divide os ficheiros temáticos acima do seu limite de tamanho, num só nível e por secções, arruma o que a análise encontrou, e a pedido percorre todas as linhas. Só escreve depois de o aprovar, com uma cópia de segurança.

Prima `t`, depois `Base de conhecimento`. A página mostra o que cada sessão carrega, o veredito da última análise e o que mudou desde então, com um botão para cada skill, e o modo de aprendizagem e os limites de tamanho da política. Até a base de conhecimento estar configurada, um bloco `Primeiros passos` no seu lugar numera os passos e marca o que deve dar. Uma execução é um turno normal da sua sessão e custa tokens. Nada corre por si, a menos que ligue uma de duas opções.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Vídeo: a base de conhecimento, 1 minuto e 19 segundos"></a></p>

**A base de conhecimento** (1:19). O Init pergunta e propõe, uma análise dá o seu veredito, o trabalho acrescenta-lhe conteúdo e o otimizador planeia uma divisão.

Tudo sobre ela, desde a primeira configuração até aos vereditos, está em [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pt.md).

## Dieta de tokens

Cada pedido leva as ferramentas da sessão, a lista das ferramentas que pode carregar a pedido, as instruções dos servidores MCP e a lista de skills, quer o trabalho as use ou não. A Dieta de tokens mede, a partir das sessões do próprio projeto na sua máquina, o que cada pedido leva e o projeto nunca usa, em tokens por pedido e como custo de uma semana.

- **As ferramentas e servidores MCP** que nenhuma sessão usou em pelo menos 10 sessões ao longo de duas semanas são propostos: `► omitir` retira um das sessões deste projeto, `✕ manter` pára a proposta, `↺ repor` devolve um. Uma conversa em curso mantém as suas ferramentas até à sua próxima compactação, para que a sua cache aguente.
- **O sinal de ciclo:** `↻3` junto a um agente quando a mesma falha voltou três vezes nas suas últimas chamadas. Só observa.
- **Nenhuma chamada a modelo, nenhum token, nenhum ficheiro escrito.** A superfície de trabalho, as suas próprias ferramentas e a web nunca são propostas.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Vídeo: a Dieta de tokens, 1 minuto e 34 segundos"></a></p>

**A Dieta de tokens** (1:34). O que cada pedido leva e o projeto nunca usa: omitido com um toque, e devolvido com a mesma facilidade.

Prima `t`, depois `Dieta de tokens`. Tudo sobre ela está em [TOKEN_DIET.md](TOKEN_DIET.pt.md).

## Compactação num limiar

Cada pedido lê a conversa inteira da cache de prompts. Numa janela de 1M uma conversa pode crescer até centenas de milhares de tokens antes de o Claude Code a compactar por si (perto do limite da janela, ou após cerca de uma hora de inatividade), e cada pedido paga-a toda. Uma compactação deixa um resumo no seu lugar, por isso os pedidos seguintes levam menos.

- **Por si por predefinição:** no fim de um turno, onde o contexto atingiu o limiar (50% por predefinição), o mod corre `/compact` ele próprio, sem som nem aviso; o registo anota-o.
- **Uma sugestão, com um interruptor:** com `Por si` desligado, o `▾` do cabeçalho pulsa em vez disso, a página do contexto diz quanto poupa por pedido compactar agora, e um som e um aviso vêm uma vez. Quem decide é você: a linha `Contexto` da página compacta depois de uma confirmação.
- **Só onde compensa:** nunca antes de o contexto ter crescido 200k tokens acima da última base (o que um pedido levava logo após a última compactação), nunca acima de 90% (a do próprio Claude Code vem primeiro), não enquanto um subagente ou uma execução de workflow trabalha, e não nos 10 minutos seguintes à última compactação. Numa janela de 200k isto quase nunca se verifica, e aí a compactação do próprio Claude Code basta.
- **Global ou esta sessão:** as definições são as próprias desta sessão (a predefinição), ou as opções globais (`/config`). Uma sessão começa com ambas iguais e mantém-nas através de um `/resume`. Uma alteração feita na página fica nesta sessão; para as alterar para as sessões novas, escolha primeiro `Global`, ou defina-as em `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Vídeo: a página do contexto, 1 minuto e 4 segundos"></a></p>

**A página do contexto** (1:04). Em que ponto está a conversa, uma compactação no limiar no fim de um turno, ou só uma sugestão.

Uma compactação custa uma chamada de resumo, e perdem-se detalhes: o Claude pode voltar a ler ficheiros. Prima `t`, depois `Contexto`. Tudo sobre ela está em [CONTEXT.md](CONTEXT.pt.md); como fizemos as contas em transcrições reais, em [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pt.md#compactação-num-limiar).

## Otimização de tokens

Estamos a trabalhar em formas de gastar menos tokens sem piorar as respostas.

- **A otimização da base de conhecimento** mantém pequeno o que cada sessão carrega: um núcleo, e ficheiros temáticos lidos só quando uma tarefa precisa deles. A configuração, a análise, a aprendizagem e o otimizador vêm com o mod (veja [Base de conhecimento](#base-de-conhecimento)); o método funciona também à mão.
- **A Dieta de tokens** mede o que cada pedido leva e um projeto nunca usa, e omite as ferramentas sem uso a um toque (veja [Dieta de tokens](#dieta-de-tokens)).
- **A compactação num limiar** compacta a conversa assim que compactar compensa (ligada por predefinição) ou, com esse interruptor desligado, diz quando compensa (veja [Compactação num limiar](#compactação-num-limiar)).
- **As sugestões de delegação** ainda estão na fase de investigação. Quando uma tarefa pode ser dividida, o modelo entregaria partes dela a subagentes, cada um num modelo e num nível de effort adequados à parte.

Documentamo-lo abertamente: o método, as medições, os custos e os erros estão em [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pt.md).

## Desenvolver

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Ficheiros:
- `hooks/register.tsx`: os hooks.
- `hooks/model.ts`: as mudanças de estado como funções puras.
- `hooks/layout.ts`: o painel como linhas dimensionadas às suas colunas e linhas.
- `hooks/format.ts`: nomes, números e larguras; tempos no idioma do painel.
- `hooks/words.ts` e `hooks/langs-*.ts`: as palavras do painel em cada um dos seus 24 idiomas.
- `hooks/update.ts`: a verificação diária de atualização, como decisões puras.
- `hooks/kb/`: as decisões da base de conhecimento como funções puras, partilhadas pelos scripts das skills e pelo painel.
- `scripts/`: a entrada Node das skills (Node 22.18 ou mais recente); só lê e escreve ficheiros.
- `skills/forge-kb-*/`: as skills da base de conhecimento.
- `types/index.d.ts`: o contrato de `$.state`.

## Palavras-chave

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

## Apoie o projeto

O **Agent Tree // Forge** é desenvolvido e mantido de forma independente e fornecido gratuitamente.

Se este plugin lhe poupa tempo de desenvolvimento, ajuda o seu negócio ou torna o seu trabalho diário mais fácil, considere dar uma ⭐ ao repositório no GitHub.

- ⭐ [Dê uma estrela ao repositório](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Partilhe o seu feedback e as suas experiências
- 🐛 [Reporte erros e sugira melhorias](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Recomende o plugin a outros programadores
- ☕ Considere patrocinar o seu desenvolvimento contínuo

Até uma simples estrela no GitHub é uma forma significativa de agradecer.

**O código aberto é de uso gratuito, mas não é gratuito de criar e manter.**

---

## Licença

Apache-2.0
