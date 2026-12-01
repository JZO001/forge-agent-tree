# Base de conhecimento

> **Novo na 0.2.0.** Quatro skills e uma página no painel configuram, analisam, fazem crescer e otimizam as instruções que o Claude Code carrega em cada sessão de um projeto. Só correm quando as inicia, ou quando liga uma de duas opções que vêm desligadas. As partes que ainda não estão construídas estão listadas em [O que ainda não faz](#o-que-ainda-não-faz).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Vídeo: a base de conhecimento, 1 minuto e 19 segundos"></a><br>Um vídeo de 1:19, narrado em inglês.</p>

O Claude Code carrega o ficheiro de instruções de um projeto em cada sessão. É o `CLAUDE.md`, juntamente com todos os ficheiros que ele importa. Cada subagente de uso geral e cada agente de workflow volta a carregá-lo. Um ficheiro assim tende a crescer até a maior parte tratar de tarefas que não são a que se tem entre mãos.

Uma base de conhecimento mantém-no pequeno. Tem duas partes:
- um **núcleo** de que toda a tarefa precisa;
- **ficheiros temáticos** que uma tarefa só lê quando precisa deles.

O núcleo contém um **mapa**, que indica as tarefas que devem ler cada ficheiro temático.

O método por trás disto, as medições e o que custam estão em [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.pt.md#otimização-da-base-de-conhecimento).

## Índice

- [A estrutura](#a-estrutura)
- [Porque manter o núcleo pequeno](#porque-manter-o-núcleo-pequeno)
- [Primeiros passos](#primeiros-passos)
- [As skills](#as-skills)
  - [forge-kb-init: configurá-la](#forge-kb-init-configurá-la)
  - [forge-kb-check: está em forma?](#forge-kb-check-está-em-forma)
  - [forge-kb-learn: mantê-la a crescer](#forge-kb-learn-mantê-la-a-crescer)
  - [forge-kb-optimize: dividi-la onde compensa, arrumá-la](#forge-kb-optimize-dividi-la-onde-compensa-arrumá-la)
- [Prova das regras](#prova-das-regras)
- [As duas definições da política](#as-duas-definições-da-política)
- [A página do painel](#a-página-do-painel)
- [Segurança](#segurança)
- [Requisitos](#requisitos)
- [Custo e dados](#custo-e-dados)
- [O que ainda não faz](#o-que-ainda-não-faz)

## A estrutura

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

- **O núcleo é o `AGENTS.md`**, e o `CLAUDE.md` apenas o importa, porque outras ferramentas de programação também leem o `AGENTS.md`.
- **O mapa é o que faz isto funcionar.** Cada linha indica um ficheiro temático e as tarefas que o devem ler primeiro, por exemplo "mexer no fluxo de pagamento, ou num reembolso". Indique as tarefas e o tema, não só os ficheiros: nos nossos testes, um gatilho que nomeava apenas ficheiros não disparou para uma tarefa que era sobre o seu tema.
- **"Always"** contém umas poucas regras de uma linha que toda a tarefa deve cumprir, cada uma a apontar para o ficheiro com os pormenores. Uma regra cara de quebrar e que atravessa vários temas pertence aqui. Uma linha assim funcionou mesmo sem o ficheiro temático ter sido aberto.
- **Partilhe-a.** Faça commit de `CLAUDE.md`, `AGENTS.md` e `AI/`, para que todos os que trabalham no projeto recebam as mesmas instruções. Só `AI/.kb/` fica fora do controlo de versões. É o que o init configura, salvo pedido em contrário.

## Porque manter o núcleo pequeno

- **Cada linha do núcleo é paga vezes sem conta.**
  - Quando uma sessão ou um agente começa, ou a cache de prompts expirou, o núcleo é escrito na cache. O Claude Code usa a duração de cache de uma hora, e escrever nela custa o dobro do preço de entrada.
  - Em cada outro pedido, o núcleo é lido da cache a uma pequena fração do preço de entrada.
- **O ganho é maior onde muitos contextos começam a frio:** subagentes, agentes de workflow, execuções sem interface, uma cache que expirou. Numa conversa longa o núcleo é lido da cache, o que é barato, por isso a poupança aí é pequena. Cada sessão continua a ganhar espaço no seu contexto.
- **Ler ficheiros temáticos também custa.** Um ficheiro temático que uma tarefa lê fica no seu contexto, e a leitura pode levar turnos extra. Uma divisão só compensa quando os gatilhos são precisos. Se toda a tarefa lê todos os ficheiros temáticos, nada se poupa.
- **Sem promessas.**
  - Não prometemos melhores respostas.
  - Numa subscrição, não podemos dizer quanto mais devagar se esgotam os limites de uso.

## Primeiros passos

1. **Instale o mod** (veja o [README](README.pt.md#instalar)). As skills vêm com ele.
2. **Abra a página.** Na pasta do projeto, abra o painel e prima `t` (a página de otimizações). Enquanto a base de conhecimento não estiver configurada, a sua linha diz `não configurada · ← comece aqui ▸`. Prima-a.
   - Ou escreva `/forge-agent-tree:forge-kb-init`: o Claude Code lista as skills sob o nome do plugin.
3. **Siga o bloco `Primeiros passos`.** Numera os passos e marca o que deve dar: o passo pulsa, e uma indicação a seu lado di-lo (`← comece aqui`). Análise, Aprender e Otimizar abrem quando o Init tiver escrito a estrutura: um núcleo com uma política. Um núcleo sem a regra de aprendizagem também conta; a página diz então que o Claude só aprende quando lhe pedem.
4. **Prima `► Init`.**
   - Examina o projeto e faz algumas perguntas numa só mensagem. Cada pergunta pode ser saltada, e "as predefinições" também é uma resposta.
   - Depois propõe os ficheiros: a sua árvore, o propósito e o gatilho de cada ficheiro, e um rascunho do núcleo. Ainda não escreve nada.
5. **Aprove-o.** Leia a proposta e prima `► escrever` (pulsa, `← quando o Claude tiver proposto`), ou corra a skill de novo com `write`.
   - `► escrever` aparece logo que o turno do init termina, também após as suas perguntas: a página não distingue perguntas de uma proposta. Prima-o quando o Claude tiver proposto os ficheiros.
   - Se um `write` não escreveu nada, `► escrever` volta uma vez, para o caso de o Claude ter proposto em vez de escrever. Um segundo `write` que não escreve nada significa que não havia nada a escrever, e não volta.
   - Porque um segundo toque: as permissões de uma skill duram só o turno em que foi iniciada.
   - Um simples "sim" também serve, mas então o Claude Code pede-lhe permissão antes de cada escrita.
6. **A partir daí** a página mostra-se inteira:
   - `► rápida` pulsa, com `← a seguir: um primeiro veredito`, até à primeira análise. Analisa a base de conhecimento e dá um veredito;
   - a aprendizagem mantém-na atualizada (veja [abaixo](#forge-kb-learn-mantê-la-a-crescer)).

## As skills

Cada skill corre como um turno normal da sua sessão, no seu modelo, como se a tivesse escrito. Os botões do painel escrevem-na por si. Enquanto o Claude está ocupado, o Claude Code põe a execução em fila até o turno terminar.

### forge-kb-init: configurá-la

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

O que uma base de conhecimento acrescenta não é um resumo do código: o código descreve-se a si próprio, e uma cópia afasta-se dele. O init escreve três coisas:
1. **A estrutura:**
   - o núcleo com o seu mapa, as regras para o manter e a regra de aprendizagem;
   - um `CLAUDE.md` que só importa o núcleo;
   - a política;
   - ficheiros temáticos para as áreas do projeto.
2. **O que só as pessoas sabem:** para que serve o projeto, as decisões e porquê, e o que não fazer. Vem das suas respostas, nunca de adivinhação.
3. **Um mapa mínimo do projeto:** só o que é lento de descobrir. Isto é, como compilar, testar e executar o projeto, os seus pontos de entrada e uma tabela curta das pastas de topo.

**Os passos:**
1. **Um levantamento.** Lê o que o Claude Code carrega, os ficheiros temáticos, a política, os ficheiros de instruções de outras ferramentas, os manifestos, a CI, os documentos e pastas, e o tamanho e a idade do histórico.
2. **Uma entrevista**, com todas as perguntas passíveis de salto:
   - para que serve o projeto e para quem;
   - o idioma em que falar consigo (por predefinição, aquele em que escreve) e o idioma da base de conhecimento (por predefinição, inglês);
   - as decisões até agora, o que não se deve fazer e o que não será construído;
   - a forma de trabalhar;
   - convenções que o código não mostra;
   - se se mantém a base de conhecimento fora do controlo de versões (por predefinição, não);
   - o modo de aprendizagem (por predefinição, escreve sozinha).
3. **Uma proposta**, e uma paragem até a aprovar.
4. **A escrita**: primeiro uma cópia de segurança, depois os ficheiros, depois a guarda (veja [Segurança](#segurança)).

**Num projeto que já tem instruções:**
- **Nunca sobrescreve.** O que acrescenta fica ao lado do texto existente, e a guarda verifica que todas as linhas que lá estavam continuam lá. Uma linha pode também ter passado para outro ficheiro.
- **Um `CLAUDE.md` com conteúdo** vê o seu texto passado palavra por palavra para o `AGENTS.md`, e torna-se a importação.
- **Um `AGENTS.md` ou uma política existentes ficam.** Só se propõem as partes da estrutura que lhes faltam, na sua própria voz.
- **Os ficheiros de instruções de outras ferramentas** (Copilot, Cursor, Gemini) são lidos: as suas regras de projeto são propostas para o núcleo, com a sua origem. Nenhum é apagado.
- **Não divide nem arruma.** Sugere a análise, que diz se uma das duas coisas é necessária.

**Noutro idioma,** todos os ficheiros são escritos nesse idioma, com uma exceção: a linha dos limites de tamanho da política fica em inglês, porque as ferramentas a leem.

### forge-kb-check: está em forma?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Analisa o núcleo e os ficheiros temáticos e dá um veredito.

**O que analisa:**
- **Contado por um script,** com exatidão e de graça:
  - os tamanhos, face aos limites de tamanho do projeto;
  - as repetições, palavra por palavra;
  - as referências mortas a ficheiros e caminhos que não existem, e a uma secção só pelo seu título (`see "Sounds"`) quando essa secção está noutro ficheiro, como uma divisão as deixa;
  - se `AI/.kb/` é ignorado pelo controlo de versões;
  - o que mudou desde que a base de conhecimento foi registada, como uma secção nova acrescentada no fim do núcleo.
- **Avaliado pelo modelo:**
  - repetições por outras palavras;
  - texto desatualizado;
  - contradições;
  - que partes do núcleo pertencem a um só tema: a parte do núcleo que poderia ser dividida.
- **Com `thorough`,** confronta também até 10 afirmações com o código.

**Só lê.** Escreve o seu relatório e mais nada, em `AI/.kb/`: `check-<time>.md` com um `.json` ao lado, e `check-latest.json` para o painel.

**Os vereditos:**

| Veredito | Quando | O que fazer |
|---|---|---|
| ▲ **dividir** | O núcleo ultrapassa o seu limite de tamanho, e metade ou mais podia ser dividida. Este veredito vem antes dos outros. | Corra [o otimizador](#forge-kb-optimize-dividi-la-onde-compensa-arrumá-la): estima primeiro o balanço, e move o texto palavra por palavra só onde compensa. |
| ▲ **dividir mais** | O mesmo, onde já existem ficheiros temáticos. | O mesmo. |
| ✓ **deixar assim** | O núcleo está dentro do seu limite de tamanho, com no máximo 5 achados de repetição ou texto desatualizado, e nenhuma falha. | Nada. O relatório lista os achados, se os quiser corrigir. |
| ✓ **deixar assim, acima do limite** | O mesmo, mas o núcleo está acima do seu limite. | Suba o limite de tamanho do núcleo para o valor que o relatório propõe: o tamanho do núcleo mais um décimo, arredondado para cima a 5 KB. Use a linha `Limite de tamanho do núcleo` da página, ou edite a linha da política. |
| ▲ **arrumar à mão** | Mais de 5 achados, ou uma falha, mas no máximo 10 no total. | Corrija os achados listados (cada um vem com `file:line`), ou peça ao Claude que os corrija. |
| ▲ **arrumar** | Mais de 10 no total. | Corra o otimizador com `tidy`: propõe uma edição para cada achado e aplica as que mantiver. |

- **Uma falha conta seja qual for o tamanho:** uma referência morta, uma contradição, ou uma afirmação que o código contradiz.
- **Os últimos quatro vereditos aplicam-se** quando o núcleo está dentro do seu limite de tamanho, ou acima dele com menos de metade divisível.
- **Os limiares** (5, 10 e metade) são valores de avaliação. Foram definidos em meia dúzia de projetos e são os mesmos para todos os projetos.

**O que deixa fora do veredito** (novo na 0.2.1):
- **Os títulos e a linha de cabeçalho de um ficheiro dividido** não contam como repetições: uma divisão deixa de propósito o título de uma secção movida no seu lugar antigo.
- **Um achado mantido de propósito:** um achado que a arrumação do otimizador manteve como está, com a sua razão, fica registado em `AI/.kb/kept.json`. O relatório lista-o em "Kept on purpose", e o veredito deixa-o de fora até o seu texto mudar. Assim o veredito estabiliza após uma única arrumação.
- **Uma referência que passa pelo lugar antigo de uma secção movida** ainda lá chega, pela remissão deixada no seu lugar. O relatório lista-a para a arrumação, que a pode apontar para o ficheiro novo.
- **Os ficheiros temáticos acima do seu limite de tamanho** são listados com o passo que os divide (o `plan` do otimizador). Um ficheiro que um plano manteve inteiro é listado à parte, com a sua razão.

**A poupança estimada.** O relatório estima também o que uma divisão teria poupado. Repete o trabalho interativo registado do projeto a partir das transcrições locais do Claude Code, como se a parte do núcleo que podia ser dividida já estivesse em ficheiros temáticos.
- É uma projeção, não uma medição, e o veredito não depende dela.
- Um projeto sem histórico recebe o ganho por evento (um pedido em cache, um arranque a frio, um agente novo) e um dia de exemplo, assim rotulados.

**Leituras de ficheiros temáticos.** Onde existem ficheiros temáticos, o relatório conta também, a partir das mesmas transcrições locais, em quantas das sessões interativas mais recentes (até 30) cada ficheiro temático foi lido. Um ficheiro lido em pelo menos metade delas, havendo 10 sessões, é nomeado: pode pertencer ao núcleo. É uma medição, só é listada, e o veredito não depende dela. Contam-se apenas as leituras do fio principal, não as de um subagente.

**Duas formas de contar:**
- **`script`** (a predefinição): o Node conta. É exato e usa menos tokens.
- **`model`**: o modelo conta por si, sem precisar de Node. Custa mais tokens e é menos exato.
- Onde falta o Node, a skill di-lo e oferece o modo modelo. Nunca muda por si.

### forge-kb-learn: mantê-la a crescer

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**O critério.** Uma entrada só entra se uma sessão futura não a pudesse descobrir a partir do código em cinco minutos, e se poupasse a essa sessão horas. Exemplos são uma medição, uma parede em que se bateu, uma alternativa rejeitada (e porquê), ou uma armadilha. "Nada que valha a pena guardar" é uma resposta válida e comum.

**A aprendizagem faz-se de duas formas:**
1. **No fim de uma tarefa, pela regra de aprendizagem do núcleo**, que o init escreve. O Claude pergunta-se se a tarefa ensinou algo que cumpre o critério. Se sim, escreve-o onde pertence, com a sua prova, regista-o, e termina a resposta com uma linha a dizer o que escreveu. No modo propõe primeiro, lista os candidatos em vez disso. Se nada cumpre o critério, não diz nada. Isto não precisa de uma execução à parte.
2. **A skill, para uma colheita deliberada:**
   - desta sessão desde a sua última colheita, até à última compactação (o que veio depois ainda está no contexto do Claude);
   - ou de uma sessão passada do projeto (`session <id>`).

**Como funciona a skill:**
- **Lê um resumo da transcrição da sessão:** as palavras de ambos os lados, uma linha por cada chamada de ferramenta, as primeiras linhas de um erro e as respostas dos subagentes. Deixa de fora o raciocínio e os resultados das ferramentas. Uma sessão longa é lida por partes.
- **Corrige antes de acrescentar.** O que o trabalho provou errado ou desatualizado vem primeiro, cada correção como uma entrada própria.
- **Encaminha cada candidato:**
  - o núcleo, só para o que molda toda a tarefa;
  - um ficheiro temático, onde o leitor estará quando precisar;
  - um comentário no código;
  - a memória pessoal do assistente, para a forma como uma pessoa gosta de trabalhar. Estes só os lista, não os escreve;
  - ou lado nenhum.

**Os dois modos,** definidos na política:
- **Escreve sozinha** (a predefinição): escreve as entradas e regista cada uma em `AI/.kb/learn-log.md`, as mais recentes primeiro. Uma correção mantém o texto antigo no registo.
- **Propõe primeiro:** lista os candidatos, numerados, com a sua prova, e pára. `► escrever`, ou a skill com `write 1 3`, escreve os que mantiver.
- **`propose`** lista sempre primeiro, seja qual for o modo.

**Vigia o que escreveu** (novo na 0.2.0):
- **Um detetor para uma regra sobre um comando ou o ambiente** (um programa em falta, uma forma ou opção de que um comando precisa, um caminho, uma versão), nunca para uma decisão de design. Veja [Prova das regras](#prova-das-regras).
- **Nunca volta a acrescentar o que removeu.** Quando uma entrada que o registo diz ter acrescentado desapareceu da base de conhecimento, e o otimizador não a moveu nem reescreveu, a aprendizagem entende-a como removida por si, e não a acrescenta de novo.

**O que nunca faz:**
- **Nunca remove nem reverte a decisão de uma pessoa**, como uma regra que definiu ou um "não faremos". Em vez disso lista a decisão para si.
- **Nunca faz commit.**

### forge-kb-optimize: dividi-la onde compensa, arrumá-la

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Faz duas coisas, e só escreve depois de aprovar:
1. **Dividir:** move do núcleo para ficheiros temáticos, palavra por palavra, o que só algumas tarefas precisam, onde o balanço compensa. Também divide os ficheiros temáticos acima do seu limite de tamanho.
2. **Arrumar:** corrige o que a análise encontrou (repetições, texto desatualizado, referências mortas) ou, a pedido, percorre todas as linhas.

**Porque estima primeiro.** Mover texto para fora do núcleo poupa os seus tokens em cada pedido de uma sessão que não o lê. Uma sessão que o lê paga de volta os tokens do ficheiro, e cada leitura leva turnos extra, cada um dos quais volta a ler todo o contexto. Nos nossos testes uma divisão poupou 20% num projeto e custou 15% mais noutro: aí, pouco saiu do núcleo, e a maior parte das tarefas voltou a ler os ficheiros novos um a um. Por isso o otimizador estima o balanço antes de propor o que quer que seja, e não propõe nada quando não compensa.

**`plan`** (a predefinição) só lê:
1. **Uma amostra das tarefas do próprio projeto:** os 30 pedidos mais recentes das transcrições locais do Claude Code do projeto (o primeiro pedido real de uma sessão e cada um depois de `/clear` ou de uma longa pausa). Com menos de 10, o modelo escreve ele próprio 15 tarefas típicas, e o relatório di-lo.
2. **A passagem do modelo:** um destino para cada bloco do núcleo (ficar, um ficheiro temático novo, um existente), o nome e o gatilho de cada ficheiro novo, e para cada tarefa da amostra os ficheiros que leria. Uma tarefa cujo texto não diz sobre o que é (uma aprovação, um "continua") é marcada como pouco clara e deixada de fora.
3. **As regras, por um script:**
   - um ficheiro que metade das tarefas ou mais leria fica no núcleo;
   - dois ficheiros lidos juntos por pelo menos 70% das tarefas que leem qualquer um deles, sendo um deles inferior a 3 KB, tornam-se um só;
   - um ficheiro com menos de 2 KB junta-se ao ficheiro com que é mais lido, ou fica no núcleo;
   - a linha de cada ficheiro novo no mapa também é contada: é carregada em cada sessão.
4. **O balanço:** para cada ficheiro novo, os seus tokens em cada pedido de uma sessão que não o lê, face a 4 turnos extra do contexto da sessão onde é lido. A duração e o contexto da sessão são as medianas do próprio projeto, a partir das suas transcrições; com menos de 3 sessões registadas, valores predefinidos (40 pedidos, um contexto de 80k tokens), e o relatório di-lo. Os 4 turnos por leitura foram calibrados em execuções medidas de dois projetos. Onde já existem ficheiros temáticos e há sessões registadas que cheguem, usam-se as suas partes de leitura medidas.
5. **O veredito:** "dividir" quando a poupança líquida atinge 10% do que o núcleo custa a uma sessão; caso contrário "manter como está" e, onde o núcleo está acima do seu limite de tamanho, o conselho de subir o limite.

O relatório (`AI/.kb/optimize-<time>.md`) dá o núcleo antes e depois, os ficheiros novos com os seus gatilhos e partes, o que fica no núcleo e porquê, e o balanço. Não mostra o texto de nenhuma tarefa, só contagens e partes.

**Ficheiros temáticos acima do seu limite de tamanho** (novo na 0.2.1). `plan` também pega em cada ficheiro temático que está acima do seu limite de tamanho, a não ser que um plano o tenha mantido inteiro:
- **O modelo trabalha a partir do esquema do ficheiro:** as suas secções, e uma secção acima do limite como a sua parte inicial e as suas subsecções. Só lê uma parte onde um título não diz o suficiente, nunca o ficheiro inteiro.
- **Um só nível, nenhuma árvore.** Um ficheiro novo fica ao lado do seu ficheiro-pai, e o mapa do núcleo nomeia-o na linha do pai, com quando o ler: "Before a dialog read `AI/FRONTEND_DIALOGS.md` as well." O título de uma secção movida fica no seu lugar antigo, com "Moved word for word to `FRONTEND_DIALOGS.md` on …" por baixo, para que as referências antigas ainda lá cheguem.
- **O limite de tamanho decide o que é proposto; a estimativa só informa.** Cada item diz quanto a divisão pouparia ou custaria em tokens por sessão, ao preço de leitura da cache. Um ficheiro temático só se paga quando uma tarefa o lê, por isso numa base de conhecimento grande uma divisão muitas vezes poupa pouco, e o relatório di-lo: "proposed for the size limit".
- **O espaço do núcleo.** Cada ficheiro novo acrescenta uma frase ao mapa do núcleo, em cada pedido. O modelo é informado de quanto espaço resta ao núcleo, e prefere poucos ficheiros amplos a muitos estreitos. O relatório indica o tamanho do núcleo com todos os itens: "The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB".
- **Mantido inteiro:** um ficheiro que não se divide (uma só secção sem subsecções, ou um arquivo que nenhuma tarefa lê) fica inteiro, com a sua razão. Uma divisão que deixaria um ficheiro acima do limite divide-o mais ou diz porque é que esse ficheiro fica inteiro. Uma divisão que deixe de fora dos números também fica inteira, por sua decisão. Cada um é registado em `AI/.kb/kept.json` e não volta a ser proposto até crescer um décimo. Para voltar a planear um, nomeie-o: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Os relatórios mostram esse comando ao lado de cada ficheiro mantido inteiro.

**`write`** é a aprovação: corra a skill de novo com `write`, ou prima `► escrever`. Para manter só alguns itens, indique os seus números: `write 2,4` ou `write 1-5`. Tudo o que não for um número ou um intervalo é recusado, e nada é escrito. Um script faz o trabalho, sem modelo:
- primeiro uma cópia de segurança;
- os blocos movem-se palavra por palavra, sob os títulos em que estavam; cada ficheiro novo abre com o seu título e uma linha a dizer quando o ler; o mapa recebe uma linha por ficheiro, só com o ficheiro e o seu gatilho;
- cada ficheiro mantém os seus fins de linha;
- **a verificação de linhas:** cada linha do núcleo antigo tem de estar nos ficheiros novos palavra por palavra. Numa falha, ou num erro da guarda, a escrita é desfeita e a cópia de segurança restaurada;
- não escreve nada se a base de conhecimento mudou desde o plano;
- após a divisão de um ficheiro temático, lista as referências que chegam a uma secção movida pelo seu lugar antigo (a arrumação seguinte propõe apontá-las para o ficheiro novo), e os ficheiros fora da base de conhecimento que nomeiam um ficheiro dividido, como um comando ou um agente, para verificar à mão.

**`tidy`** parte dos achados da última análise. Se a análise é mais antiga do que a última alteração da base de conhecimento, pede primeiro uma análise.
- O modelo propõe uma edição para cada achado: o texto antigo exato, o texto novo, o tipo e porquê.
- **Nunca** inventa uma regra, enfraquece um "tem de", nem remove a decisão de uma pessoa ou uma linha de "não faremos". Uma decisão de design fica mesmo onde o código a cumpre. Uma contradição é listada para si, nunca resolvida. Onde um dos seus lados é a linha de aprendizagem da política, a linha `Aprendizagem` da página resolve-a com um toque.
- **Pode manter um achado como está,** com a sua razão: duas entradas da mesma forma que registam coisas diferentes, por exemplo. `tidy write` regista-o, e a análise deixa-o de fora até o seu texto mudar.
- Recebe uma lista numerada. `tidy write`, com os números a manter (nenhum: todos), ou `► escrever`, aplica-as: uma cópia de segurança, cada edição só onde o seu texto antigo aparece exatamente uma vez, a repetição do registo (as edições aplicadas ao texto antigo têm de dar exatamente o texto novo), a guarda e um registo de alterações (`AI/.kb/changes-<time>.md`).

**`tidy full`** é a passagem cuidadosa por todas as linhas de todos os ficheiros, só a pedido: um subagente por ficheiro, com as mesmas regras, e mais uma verificação, a de que cada linha antiga ou se mantém ou é justificada por uma edição.
- **Quando compensa:** só após uma grande remodelação, como muitos documentos fundidos, a primeira arrumação de um projeto antigo, ou uma grande divisão. Numa base de conhecimento mantida à mão ganha pouco: na nossa medição deixou uma 0.6% mais pequena, e o seu valor foram algumas correções, uma delas um erro real que a análise não tinha visto.
- **O que custa:** cerca de $3–6 para uma base de conhecimento de 115 KB, mais para uma maior. Acima de 200 KB pára primeiro com a sua estimativa, e `tidy full go` (ou `► correr` na página) executa-a.
- **O que vigiar:** leia a lista numerada antes de a aprovar. Reescreve texto, e as contradições são suas para decidir.

**O que não faz:** não cria uma árvore (cada ficheiro temático fica a um só nível sob o mapa do núcleo), não faz commit e não corre por si: nenhuma opção a inicia. A passagem completa só reformula: não divide nada.

## Prova das regras

Uma regra sobre um comando ou o ambiente pode ser confrontada com o que as suas sessões fazem. A aprendizagem dá a tal regra um **detetor**, e a análise conta, nas suas sessões, quantas vezes a regra surgiu, se manteve ou foi contrariada.

- **Um detetor** nomeia a sua regra (o ficheiro e as primeiras palavras da regra tal como lá estão) e três padrões:
  - `scope`, sobre os comandos: quando a regra importa (`pytest`);
  - `confirm`, sobre um tal comando e a sua saída: a regra manteve-se (`python -m pytest` e os seus testes passaram);
  - `contradict`, opcional: a regra não se manteve, por exemplo a forma contra a qual avisa funcionou. A falha que ensinou a regra confirma-a, por isso nunca é o contradict.
- **Só é aceite com prova.** O script da aprendizagem só guarda um detetor onde o seu `confirm` se manteve em pelo menos duas das sessões mais recentes do projeto, e nomeia ele próprio essas sessões. Um padrão tem de compilar, ficar abaixo de 200 caracteres e não conter grupo repetido com uma repetição dentro (que poderia correr para sempre). Um detetor que falhe isto é deixado de fora, e a regra fica como escrita.
- **Aceite, fica fixo.** Depois só o seu `contradict` pode mudar: uma correção só pode tirar uma regra da prova, nunca inventá-la. Um detetor novo precisa de um id novo.
- **A análise conta-o**, com o script, nas 30 sessões interativas mais recentes: uma secção **Rule evidence** no seu relatório, uma tabela das regras com quantas sessões cada uma surgiu, se manteve e foi contrariada, e as regras que nunca surgiram. Uma regra contrariada mais recentemente do que se manteve pela última vez é um achado, a partir de 10 sessões: pode estar desatualizada. O veredito não depende disto.
- **O painel** mostra-o sob `Última análise`: `regras  12 vigiadas · ▲ 1 contradita`.
- **Os detetores são locais,** em `AI/.kb/detectors.json`, ao lado do estado das outras ferramentas. O modo modelo da análise (sem Node) não conta nenhum.

## As duas definições da política

A política (`AI/README.md`) pertence ao projeto. Diz:
- o que vale a pena escrever e onde vai;
- que forma toma uma entrada: a regra ou o facto, porquê, e como o sabemos (medido, lido ou inferido);
- corrigir antes de acrescentar;
- como escrever.

Duas das suas linhas são definições que as ferramentas leem:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **O modo de aprendizagem** é `escreve sozinha` ou `propõe primeiro`.
- **Os limites de tamanho:**
  - **As predefinições são 15 KB para o núcleo e 25 KB para um ficheiro temático.** São valores de avaliação, não medições.
  - **Um projeto grande e bem organizado pode precisar de um núcleo maior para sempre.** A análise diz então "deixar assim, acima do limite" e propõe um valor novo.
  - **Sem a linha, valem as predefinições.** O `► Init` acrescenta a linha ao lado do texto existente.
- **Alterá-los:**
  - A página altera qualquer das definições com um toque, e faz primeiro uma cópia de segurança da política.
  - Os limites de tamanho mudam em passos de 5 KB, entre 5–100 KB para o núcleo e 10–100 KB para um ficheiro temático.
  - Ou edite a linha à mão.
- **As duas linhas só são reconhecidas em inglês, como escritas acima.** Numa base de conhecimento escrita noutro idioma, estas duas linhas ficam em inglês.

## A página do painel

`t` abre a página de otimizações, uma linha por cada forma de gastar menos tokens. A sua linha `Base de conhecimento` abre esta página. `h` mostra a ajuda própria da página.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="A página da base de conhecimento no Forge HUD: uma análise rápida espera pelo turno, corre, e o veredito passa de arrumar à mão para deixar assim"></p>

| Linha | O que mostra |
|---|---|
| `Sempre carregado` | Os ficheiros do núcleo, o seu tamanho e uma estimativa dos seus tokens. Sob ela, `▲ acima do limite de tamanho de 15 KB` quando o núcleo está acima do seu limite. |
| `Tópicos` | Quantos há, onde, e o seu tamanho. `▲ 1 acima de 25 KB` quando um ficheiro está acima do seu limite; um ficheiro que um plano manteve inteiro não conta até crescer um décimo. |
| `Última análise` | O veredito com o seu sinal, e quando correu. Sob ela, a poupança estimada, `automático · ≈$0.31` quando o mod iniciou ele próprio a análise, e a [prova das regras](#prova-das-regras) (`regras  12 vigiadas · ▲ 1 contradita`) onde a aprendizagem escreveu detetores. Uma contradição aparece sob ela como `▲ 1 contradição · decisão sua`; onde um dos lados é a linha de aprendizagem da política, uma linha diz que a linha `Aprendizagem` a resolve com um toque. Enquanto houver uma contradição, o veredito nunca é marcado como feito. |
| `Alterado depois` | Os ficheiros editados desde que a base de conhecimento foi registada, e os novos (`+AI/x.md`). `▲ uma secção nova no fim: …` quando o núcleo cresceu no seu fim, que não é onde deve ir o conhecimento novo. |
| `Análise  ► rápida  ► completa` | Corre a análise. |
| `Aprender  ► agora  ► propor` | Corre a aprendizagem. `► agora` escreve ou lista, como diz o modo do projeto. Sob ela está a última entrada do registo da aprendizagem (`última vez: ✓ 3 entradas`, ou `última vez: nada guardado`). |
| `► Init` | Corre o init. A seu lado, `✓ a estrutura está completa`, ou o que falta à estrutura (`falta: a política, …`). Um núcleo sem a regra de aprendizagem di-lo a azul por baixo: o Claude então só aprende quando lhe pedem, e `► Init` acrescenta a regra. |
| `► escrever` | Aparece quando `► Init` ou `► propor` terminou nesta sessão, e aprova o que propôs. |
| `Otimizar  ► plano  ► arrumar  ► tudo` | Corre o otimizador: um plano que divide o núcleo e os ficheiros temáticos acima do seu limite, uma arrumação a partir da última análise, ou a passagem completa, que só reformula. Sob ela, a estimativa da passagem completa a partir do tamanho da base de conhecimento, e o último passo (`última vez: ▲ plano: dividir · 89.5 KB → 10.3 KB · ≈ +50%`, `última vez: ▲ plano: dividir 5 tópicos · 7 novos`, `última vez: ✓ 2 edições escritas`, `última vez: ▲ 31 ficam como estão, por aprovar`, `última vez: nada a corrigir · 1 contradição para si`). Os seus botões esperam por uma primeira análise. |
| `► escrever`, `► correr` (Otimizar) | A aprovação por que espera o último passo do otimizador: `► escrever` após um plano que diz dividir, uma lista de edições, ou achados mantidos como estão; `► correr` para a passagem completa que parou na sua estimativa. Pulsa. |
| `Aprendizagem  ● escreve sozinha  ○ propõe primeiro` | O modo de aprendizagem. Um toque altera a linha da política. Mostrada quando o projeto tem uma política. |
| `Limite de tamanho do núcleo  − 15 KB +` | O limite de tamanho do núcleo. Um toque altera a linha da política. Esbatida, e não um botão, enquanto a política não tiver tal linha. |
| `Limite de um ficheiro temático  − 25 KB +` | O mesmo, para um ficheiro temático. |

- **Premir o botão de uma skill:**
  - Enquanto o Claude trabalha, a linha mostra `‖ em fila`.
  - Quando a execução começa, a linha mostra um spinner até o seu resultado aparecer.
- **Os sinais:**
  - o que se pode premir é ciano;
  - `●` marca o valor em uso, e `○` outro valor;
  - `▲` significa que algo precisa de um olhar.
- **Sob cada skill** uma linha diz o que ela faz aos ficheiros: `só lê: …` (Análise), `escreve em AGENTS.md ou AI/; ► propor pergunta antes` (Aprender), `divide o que passa o limite ou arruma; ► escrever` e `► tudo: só reformula · ≈ $… · raramente compensa` (Otimizar), `propõe, escreve após ► escrever; nunca sobrescreve` (Init).
- **O que pulsa**, um de cada vez: o `► escrever` ou `► correr` do otimizador enquanto o seu último passo espera por si; senão `► plano` num veredito "dividir", `► arrumar` em "arrumar" (a não ser que só restem contradições, que só a si cabe resolver), depois `► plano` onde um ficheiro temático está acima do seu limite de tamanho. Depois de o otimizador ter respondido à análise, fica em repouso até à análise seguinte. Enquanto o turno do Claude corre, nada pulsa: um toque só ficaria à espera na fila. `► tudo` nunca pulsa: raramente compensa.
- **Até a base de conhecimento estar configurada** (um núcleo com uma política), um bloco `Primeiros passos` ocupa o lugar das skills:
  - passos numerados: `► Init`, depois Análise, Aprender e Otimizar, esbatidos e marcados `após Init`, sem botão até o init ter escrito a estrutura;
  - o passo a dar pulsa, e uma indicação por palavras a seu lado di-lo: `← comece aqui` junto a `► Init`, depois `← quando o Claude tiver proposto` junto a `► escrever`;
  - sob `► Init`, o que falta à estrutura (`falta: …`); um projeto sem nenhuma base de conhecimento diz "Ainda nada é carregado em cada sessão." acima do bloco;
  - o modo de aprendizagem e os limites de tamanho aparecem quando o init tiver escrito a política.
  - Escrita, cada skill continua a correr: o bloco só orienta.
  - Quando a estrutura está configurada, a página mostra-se inteira, e `► rápida` pulsa com `← a seguir: um primeiro veredito` até à primeira análise.
  - Com a opção Movimento desligada nada pulsa; as indicações ficam.

**As suas opções** estão no fundo da página. Estão também em `/config`, como "Base de conhecimento: …".

| Opção | Predefinição | |
|---|---|---|
| Análise com | `script` | Como a análise conta quando um botão a inicia: `script` (Node; exato, menos tokens) ou `model` (sem Node; mais tokens, menos exato). `off` não mostra números ao vivo na página, só os do último relatório, e não corre nenhuma automação. |
| Automação | ligada | Volta a contar os números da página uma vez quando uma sessão começa, após um turno que editou um ficheiro da base de conhecimento, e no seu temporizador. Um problema põe um `▲` amarelo junto a `t`. Só lê ficheiros e não custa tokens. |
| Temporizador | 10 minutos | Com a automação ligada, conta também a cada tantos minutos (0, 5, 10 ou 30), para que uma edição feita noutro editor também apareça. |
| Analisa sozinho | desligada | Com a automação ligada, quando encontra um problema novo, o mod inicia `► rápida` por si. Fá-lo uma vez por cada estado da base de conhecimento, quando o Claude está inativo. **Custa tokens**: cerca de $0.2–0.6 no Claude Opus 5.5 a preços de API. |
| Aprende sozinho | desligada | Depois de a conversa ser compactada, o mod inicia a aprendizagem no fim do turno, uma vez por compactação. **Custa tokens.** Enquanto está desligada, um `▲` após uma compactação diz que pode valer a pena correr a aprendizagem. |

## Segurança

- **Uma cópia de segurança antes de cada escrita.** O init, a aprendizagem, o otimizador e as duas definições da página fazem primeiro cópia de segurança dos ficheiros que vão alterar, para `AI/.kb/backup-<time>/`. Os ficheiros de instruções estão muitas vezes por submeter ou ignorados, por isso não se pode contar com o git para os repor. Uma execução que não alterou nada remove a sua cópia.
- **Uma guarda após cada escrita.** O init e a aprendizagem comparam as linhas dos ficheiros antes e depois.
  - **Para o init, são erros:**
    - uma linha removida ou substituída (uma linha movida para outro ficheiro não faz mal);
    - um marcador de posição deixado no texto;
    - um ficheiro temático em falta no mapa;
    - uma estrutura com uma parte em falta.
  - **Para a aprendizagem, são erros:**
    - a decisão de uma pessoa removida;
    - um ficheiro temático sem linha no mapa.
  - **Uma correção é permitida**, e listada para o registo.
  - **A divisão do otimizador** é tratada como o init (uma linha pode mover-se, nunca desaparecer), e a sua arrumação como a aprendizagem. Num erro desfaz ele próprio a escrita.
  - **O que acontece a um erro:** a skill corrige-o a partir da cópia de segurança e volta a correr a guarda.
- **Permissões estreitas.** Cada skill só pode escrever estes ficheiros:
  - a análise: `AI/.kb/`;
  - o init e a aprendizagem: `CLAUDE.md`, `AGENTS.md` e `AI/`;
  - e o init também `.gitignore`;
  - o otimizador: `AI/.kb/` (as suas respostas); o seu script só altera a base de conhecimento num passo `write` que pediu.
  - Tudo o resto não está pré-aprovado: aplicam-se-lhe as regras de permissão habituais do Claude Code.
- **A página escreve um ficheiro:** as duas linhas da política, a um toque, após uma cópia de segurança.
- **Nunca:** um commit, um push, uma alteração ao código, ou uma execução de uma compilação ou de um teste.

## Requisitos

- **Claude Code 2.1.328 ou mais recente**, com o mod instalado.
- **Node.js 22.18 ou mais recente** para os scripts das skills, que executam TypeScript diretamente. Sem ele:
  - a análise oferece o seu modo modelo;
  - o init e a aprendizagem seguem sem o script. Continuam a fazer primeiro cópia de segurança de cada ficheiro, mas não há guarda nem estado registado, e di-lo.
- As skills são skills de agente simples. O GitHub Copilot CLI carregou-as num teste, mas só o Claude Code é suportado.

## Custo e dados

- **Uma execução é um turno normal da sua sessão, no seu modelo.** Custa tokens a preços de API, ou conta para os limites de uso do seu plano numa subscrição.
- **O que custaram as execuções nos nossos testes.** São exemplos medidos, não promessas: novembro de 2026, Claude Opus 5.5, preços de API, meia dúzia de projetos.
  - um init: $0.6–1.0;
  - uma aprendizagem: $0.25–0.8;
  - uma análise rápida: $0.2–0.6;
  - um plano do otimizador: $0.6–0.75; uma arrumação: cerca de $0.25; um passo `write`: $0.15–0.45 (o turno; a própria movimentação é um script);
  - uma passagem completa: cerca de $3–6 para 115 KB.
- **A automação e o seu temporizador só leem ficheiros e não custam tokens.** Só Analisa sozinho e Aprende sozinho iniciam execuções por si, e ambos vêm desligados.
- **O que é lido:**
  - os ficheiros do projeto;
  - para a aprendizagem e a poupança estimada, as transcrições locais do Claude Code deste projeto (`~/.claude/projects/<project>/`);
  - para o plano do otimizador, o texto dos pedidos mais recentes dessas transcrições (no máximo 30, cada um cortado a 400 caracteres), como amostra. Vai para o modelo da sua sessão como qualquer ficheiro que o Claude lê; o seu relatório só contém contagens.
- **O que sai da sua máquina:** nada além das chamadas ao modelo da própria sessão do Claude Code. Veja [PRIVACY.md](../PRIVACY.md).

## O que ainda não faz

- **O balanço do otimizador é uma estimativa.** Os seus 4 turnos por leitura foram calibrados em dois projetos, e a sua amostra é o juízo do modelo sobre que ficheiros cada tarefa leria. Após uma divisão, a secção "Topic file reads" da análise mostra as leituras reais.
- **Um ficheiro temático só se divide pelos seus títulos.** Uma secção acima do limite de tamanho sem subsecções não pode ser dividida, e fica inteira; agrupá-la à mão em subsecções permite que um plano posterior a divida.
- **A divisão de um ficheiro temático serve mais o seu limite de tamanho do que os tokens.** Um ficheiro temático só se paga quando uma tarefa o lê, por isso a sua estimativa é uma orientação: no nosso segundo projeto, a estimativa de cada divisão proposta foi uma pequena perda.
- **Os limiares e os limites de tamanho predefinidos são valores de avaliação.** Vêm de meia dúzia de projetos, de um vazio a um cujo núcleo tinha crescido além de 50 KB.
- **A parte do modelo de uma análise pode diferir entre execuções.** A parte do script é exata.
