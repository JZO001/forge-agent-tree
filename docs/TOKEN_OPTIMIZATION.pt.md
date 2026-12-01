# Otimização de tokens

Estamos a trabalhar em formas de gastar menos tokens no Claude Code sem piorar as respostas. Esta página regista cada técnica abertamente, para que qualquer pessoa possa verificar as nossas afirmações:
- o que fizemos;
- o que medimos;
- o que custou;
- o que correu mal.

Os métodos são escritos para qualquer projeto. Os valores vêm dos projetos que medimos, e estão identificados como exemplos.

| Técnica | Estado |
|---|---|
| [Otimização da base de conhecimento](#otimização-da-base-de-conhecimento) | **No mod desde a 0.2.0.** Quatro skills e uma página no painel configuram a base de conhecimento de um projeto, analisam-na, mantêm-na atualizada e otimizam-na (veja [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pt.md)). Um teste de comportamento em tarefas reais de programação considerou a divisão segura para a qualidade, enquanto a sua poupança dependia do projeto ([Exemplo 4](#exemplo-4-testes-de-comportamento-em-tarefas-reais-de-programação-novembro-de-2026)), e uma semana de trabalho real após a divisão deste repositório poupou 20% do seu custo ([Exemplo 5](#exemplo-5-uma-semana-de-trabalho-real-após-a-divisão-novembro-de-2026)), por isso o otimizador estima o balanço antes de dividir ([O balanço do otimizador](#o-balanço-do-otimizador)). O método abaixo funciona também à mão. Nada que custe tokens corre a menos que o inicie, ou ligue uma de duas opções que vêm desligadas. |
| [Dieta de tokens](#dieta-de-tokens) | **No mod desde a 0.2.0.** Uma página no painel mede o que cada pedido leva e as sessões de um projeto nunca usam, propõe omitir a um toque as ferramentas e servidores MCP sem uso, e assinala um agente que continua a esbarrar na mesma falha (veja [TOKEN_DIET.md](TOKEN_DIET.pt.md)). Não chama nenhum modelo e não custa tokens. |
| [Compactação num limiar](#compactação-num-limiar) | **No mod desde a 0.2.0.** No fim de um turno, onde o contexto atingiu um limiar (50% por predefinição) e cresceu 200k tokens acima da última base, o painel compacta por si (ligado por predefinição desde a 0.2.1), ou, com esse interruptor desligado, diz que compactar compensa (veja [CONTEXT.md](CONTEXT.pt.md)). Uma repetição de transcrições reais pôs a poupança em 15–18% do custo das conversas principais a 50%, antes do que uma compactação perde. |
| [Sugestões de delegação: modelo e effort para subtarefas](#sugestões-de-delegação-modelo-e-effort-para-subtarefas) | **Investigação, encerrada.** Três passos estão medidos (novembro de 2026). O modelo segue a sugestão quando delega, mas raramente delega, e em tarefas de um só prompt delegar não poupou nada. Em perguntas de pesquisa, o modelo pequeno com effort médio ficou dentro da nossa fasquia face ao grande a 3% do custo. Num teste A/B em tarefas realistas o modelo delegou uma vez em 60 sessões, e nem a sugestão nem o encaminhamento pelo mod baixaram o custo ([O que o teste A/B mostrou](#o-que-o-teste-ab-mostrou)). Nada está construído. |

## Otimização da base de conhecimento

### O problema

O Claude Code carrega o ficheiro de instruções de um projeto em **cada** sessão: `CLAUDE.md`, e `AGENTS.md` através dele. Cada subagente de uso geral e cada agente de workflow volta a carregá-lo. Um ficheiro assim cresce com o projeto, até a maior parte ser relevante só para algumas tarefas. No primeiro repositório que medimos, tinha chegado a 91 KB, cerca de 30 000 tokens, carregados em cada sessão e em cada agente.

### A abordagem

- **Um núcleo pequeno** de que toda a tarefa precisa fica no ficheiro de instruções.
- **Ficheiros temáticos** (`AI/*.md`) ficam com o resto, um tema por ficheiro.
- **Um mapa** no núcleo indica, para cada ficheiro temático, as tarefas antes das quais a sua leitura é obrigatória.
- **"Always":** umas poucas regras que toda a tarefa deve cumprir, e que atravessam vários temas, recebem um resumo de uma linha no núcleo, com um apontador para o seu ficheiro.

Como as skills do mod configuram isto e o mantêm em forma está em [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pt.md). Este capítulo trata de mais duas coisas:
- o método para passar para esta estrutura um ficheiro de instruções existente que cresceu muito, sem perder nada;
- como saber se a mudança compensou.

### O método

1. **Cópia de segurança.** Cada execução copia primeiro os ficheiros que vai tocar. Os ficheiros de instruções estão muitas vezes ignorados pelo git ou por submeter, por isso não se pode contar com o git para os repor.
2. **Fazer um inventário antes.** Decomponha a base de conhecimento em itens atómicos, cada um uma regra, decisão, facto, lição, procedimento ou referência. Cada item tem:
   - uma afirmação de uma frase;
   - uma força: must, should ou info;
   - uma citação exata da fonte, com a sua linha;
   - uma data, quem o decidiu e o motivo, quando o texto os dá.

   Um script verifica que cada citação existe palavra por palavra na fonte e que cada título e parágrafo está coberto.
3. **Fase 1: mover palavra por palavra.** As secções passam para ficheiros temáticos sem alteração. Só o mapa do núcleo, os seus resumos de uma linha ("Always") e as suas regras de trabalho são texto novo. Um script verifica depois que cada linha não vazia do ficheiro antigo continua a existir, inalterada, nos ficheiros novos.
4. **Comparar depois.** Como a movimentação é palavra por palavra, a linha citada de cada item encontra-se mecanicamente. A sua condição de carregamento vem do mapa:
   - **mantido no núcleo:** sempre carregado;
   - **despromovido:** carregado só no seu gatilho;
   - **inalcançável:** nenhum gatilho leva a ele;
   - **perdido.**
5. **Fase 2: condensar, com cuidado.**
   - **O que sai:** repetições, texto desatualizado, referências a uma secção só pelo seu título, e verbosidade.
   - **O que fica:**
     - uma decisão de design, mesmo quando o código a cumpre, porque o código não mostra que é um requisito;
     - cada regra, número, condição, motivo e data.
   - **O registo de alterações:** cada alteração entra nele, com o seu tipo, o texto antigo palavra por palavra, o texto novo e porquê.
   - **A verificação:** um script verifica que cada linha dos ficheiros antigos ou continua lá ou está justificada no registo. Depois repete o registo: cada alteração registada, aplicada ao texto antigo, tem de dar exatamente o texto novo.
6. **Fazer o exame de conhecimento.** As mesmas perguntas vão para a base de conhecimento antiga e para a nova, para ver se o modelo ainda encontra e aplica as regras (pormenores abaixo).
   - Compensa o seu custo após uma divisão.
   - Após uma condensação, corra-o só nos ficheiros que encolheram pelo menos 10%.

#### O exame de conhecimento

- **Perguntas do inventário antigo:** algumas sobre o núcleo e sobre cada ficheiro temático. O nosso primeiro exame teve 60 perguntas, 8 sobre o núcleo e 4 por cada ficheiro temático.
  - **Perguntas de cenário** (44 das 60): uma pequena tarefa realista cuja resposta certa depende de uma regra, sem a nomear. Por exemplo: "acrescenta `started 3m ago` a uma linha de agente: que cor levam `3m` e `ago`?"
  - **Perguntas de memória** (16 das 60).
  - Cada pergunta tem uma chave de resposta e uma condição de "errado se".
- **Duas sandboxes.** Ambas são clones locais do repositório sem remoto. Uma contém o ficheiro de instruções antigo, a outra o núcleo e os ficheiros temáticos novos.
- **Sessões novas sem interface.** Cada pergunta corre numa sessão `claude -p` nova em cada sandbox, duas vezes:
  - só as ferramentas Read, Grep e Glob estão disponíveis;
  - sem servidores MCP, e sem sessão guardada.

  O registo da sessão mostra que ficheiros temáticos o modelo leu.
- **Classificação cega.** Uma sessão à parte numa pasta neutra classifica as quatro respostas a cada pergunta face à chave. Vê-as sob etiquetas baralhadas e nunca sabe que base de conhecimento escreveu qual.
- **Regressão:** a base de conhecimento antiga pontua em média pelo menos meio ponto melhor, contando passou como 1, parcial como 0.5 e falhou como 0.

### Estimar a poupança

A poupança pode ser estimada antes da divisão, a partir do histórico do próprio projeto, sem uma chamada a modelo. O Claude Code guarda uma transcrição local de cada sessão (`~/.claude/projects/<project>/`). Cada pedido ao modelo nela regista os seus tokens:
- escritos na cache de prompts;
- lidos dela;
- entrada sem cache;
- saída.

A estimativa repete esse trabalho passado como se o núcleo mais pequeno estivesse em vigor.

- **A diferença por carregamento (Δ):** quantos tokens a menos leva a parte sempre carregada. Os tamanhos dos ficheiros dão uma estimativa gratuita; duas execuções curtas sem interface, uma por estrutura, medem-na.
- **Que pedidos levam o ficheiro de instruções:**
  - a sessão principal, os subagentes de uso geral e os agentes de workflow carregam-no;
  - os agentes de pesquisa integrados (como Explore e Plan) e os agentes de guia não.
- **Escrito ou lido:**
  - Num arranque a frio, o ficheiro é escrito na cache. Isso abrange uma sessão ou agente novo, o primeiro pedido após uma compactação, e uma cache expirada. Com a duração de uma hora, uma escrita custa o dobro do preço de entrada.
  - Em cada outro pedido é lido, a uma pequena fração do preço de entrada.
  - O uso de cada pedido mostra qual dos casos.
- **O advisor** lê a transcrição reencaminhada sem cache, por isso cada consulta paga o ficheiro ao preço de entrada do modelo do advisor.
- **O que volta:**
  - Os ficheiros temáticos que uma tarefa lê ficam no resto desse contexto.
  - Lê-los pode levar turnos extra, e cada turno extra volta a ler todo o contexto.

**Sem histórico** (um projeto novo, ou um ficheiro de instruções copiado de outro projeto), não há nada a repetir. A análise mostra então:
- o ganho por evento: um pedido em cache, um arranque a frio, um agente novo, uma consulta ao advisor;
- sessões de exemplo genéricas, identificadas como exemplos.

Diz também que ainda não existem dados do projeto, e que vale a pena correr uma estimativa real após alguns dias de trabalho.

#### Exemplo: o primeiro repositório

É uma projeção, não uma medição. Toma dois dias de trabalho no repositório antes da divisão ($497 a preços de API) e recalcula-os com os tamanhos dos ficheiros depois dela.

| Ficheiros temáticos lidos por contexto | Poupança líquida | Mantém-se positiva enquanto as leituras acrescentarem menos de |
|---|---|---|
| nenhum (o limite superior) | 6.0% | 12.8% mais turnos |
| 2 | 5.0% | 10.7% mais turnos |
| 4 | 4.0% | 8.6% mais turnos |
| todos os 13 | −0.2% | nunca: perde mesmo sem turnos extra |

- **O limite superior em tokens:**
  - 18% menos escritos na cache;
  - 6.5% menos lidos dela;
  - 6.8% menos entrada do advisor sem cache.
- **As sessões principais longas ganham pouco.** O seu contexto chega a centenas de milhares de tokens, por isso 30 000 a menos é uma pequena parte, e as leituras da cache são baratas.
- **Os arranques a frio ganham mais:** agentes novos, execuções sem interface, uma cache expirada. Nas execuções curtas sem interface do exame, a estrutura nova custou 44% menos por pergunta.
- **Ler todos os ficheiros temáticos perde.** A divisão só compensa quando os gatilhos são precisos.
- **O líquido depende de duas coisas ainda não medidas em trabalho real:**
  - quantos ficheiros temáticos um contexto lê;
  - quantos turnos isso acrescenta.

  Uma medição posterior em sessões reais com a estrutura nova substitui estes pressupostos. Como toda a estimativa aqui, só corre quando a pede. Uma semana após a divisão, essa medição chegou: [Exemplo 5](#exemplo-5-uma-semana-de-trabalho-real-após-a-divisão-novembro-de-2026).

### O que aprendemos (e o que uma ferramenta tem de fazer)

1. **Mover palavra por palavra primeiro, condensar depois.** Uma movimentação palavra por palavra pode ser provada sem perdas por um script: 502 de 502 linhas na nossa primeira divisão. Reescrever não se pode provar assim, por isso vem em segundo lugar, com um registo de alterações, depois de a primeira fase ser aprovada.
2. **Fazer sempre cópia de segurança.** No nosso primeiro projeto os ficheiros de instruções estavam ignorados pelo git, por isso o git não os teria reposto.
3. **Dar aos avaliadores do inventário uma só grelha.**
   - Os nossos seis avaliadores, cada um a trabalhar na sua fatia, classificaram como "must" entre 12% e 85% de texto descritivo semelhante, por isso as contagens não eram comparáveis.
   - Reavaliar tudo numa só passagem, com uma grelha e exemplos partilhados, resolveu-o: 703 must, 4 should, 254 info.
4. **"0 inalcançáveis" não prova nada** quando o mapa e os ficheiros vêm da mesma lista: cada ficheiro é alcançável por construção. Só os testes de comportamento mostram se um gatilho dispara para uma tarefa real.
5. **Verificar as linhas de resumo.** Os resumos de uma linha do núcleo são texto novo. Dois dos nossos primeiros sete estavam incorretos face à fonte. As regras que enunciaram mal:
   - os nomes de modelos e os sinais não se traduzem;
   - três sinais do tempo são a exceção conhecida à regra de uma célula.
6. **Nomear um gatilho pelo tema, não só pelos ficheiros.**
   - O nosso exame encontrou dois gatilhos que nomeavam ficheiros mas não o tema. Uma pergunta sobre registar notificações nunca abriu o ficheiro de notificações, por isso o modelo não conhecia uma regra que proíbe exatamente esse hook.
   - Alargar ambos os gatilhos resolveu-o.
   - Para uma regra transversal e cara de quebrar, um resumo "Always" de uma linha no núcleo funcionou mesmo onde o ficheiro temático não foi aberto.
7. **Uma única pontuação pode esconder uma lacuna de conhecimento.**
   - Numa pergunta, ambas as versões falharam a chave estrita. Mas a antiga citou a regra que proíbe e assinalou o conflito, enquanto a nova não conhecia a regra de todo.
   - Classifique duas coisas em separado: a resposta **conhece** a regra, e **cumpre-a**.
   - Quando a tarefa conflitua com uma regra, assinalar o conflito e perguntar conta como correto.
8. **O exame encontra também desvios entre a base de conhecimento e o código.**
   - No nosso exame, a versão nova abriu um teste e reportou o que ele realmente faz: testa 7 larguras. O ficheiro de instruções dizia "todas as larguras de 36 a 120", e a versão antiga repetiu-o.
   - Parecia uma regressão. Era uma regra errada, e corrigimos o texto.
   - Uma ferramenta tem de reportar tais casos como uma categoria própria: a base de conhecimento e o código discordam.
9. **A classificação é ruidosa.** A mesma resposta foi classificada "passou" uma vez e "parcial" outra, conforme as respostas classificadas a seu lado. Repita cada pergunta, pelo menos duas vezes por versão, e conte uma regressão só quando for consistente.
10. **O executor tem de respeitar exatamente o orçamento.**
    - A nossa primeira repetição contou duas vezes o custo de execuções anteriores e parou após uma execução. Corrigimo-lo.
    - Correr todas as primeiras tentativas antes de qualquer segunda tentativa significa que uma paragem por orçamento ainda deixa cada pergunta respondida uma vez em ambas as versões.
11. **Experimente numa sandbox.** Use clones locais sem remoto, sem servidores MCP e com ferramentas só de leitura, para que nenhuma sessão de teste possa fazer push, publicar ou escrever onde quer que seja.
12. **Os subagentes não substituem sessões novas.**
    - Um subagente trabalha na pasta do progenitor, recebe as instruções como o progenitor, e herda o seu enquadramento.
    - Só uma sessão separada sem interface mostra como uma sessão nova se comporta com uma dada base de conhecimento, e só ela reporta os seus tokens e custo exatos.
13. **Ser honesto quanto à poupança.**
    - Na conversa principal o ficheiro de instruções é lido da cache, o que custa uma fração de cêntimo por pedido, por isso a poupança aí é pequena.
    - É maior onde muitos agentes começam ou a cache arrefece, e cada sessão ganha espaço de contexto.
    - Não prometemos um ganho de qualidade.
    - Numa subscrição não podemos dizer quanto mais devagar se gastam os limites.
14. **O grande ganho é a divisão. Condensar é uma correção.**
    - Nos dois projetos que medimos, a divisão cortou o texto sempre carregado em 86% e 69%.
    - Uma condensação cuidadosa ganhou 0.6% e 2.2%.
    - O seu valor é a correção: o texto desatualizado, as contradições e as referências erradas saem.
15. **Por isso trabalhe nesta ordem:**
    1. analisar;
    2. dividir, quando o núcleo ultrapassa o seu limite de tamanho e grande parte dele pertence a um só tema;
    3. depois arrumar, à mão ou guiado.
16. **Uma linha do mapa é paga em cada sessão.** Dê-lhe só o ficheiro e o seu gatilho. Numa das nossas divisões, uma descrição em cada linha custou 6 KB por sete linhas.
17. **Repetir o registo de alterações.** Uma verificação de linhas falha uma alteração que atravessa várias linhas. Aplicar cada alteração registada ao texto antigo tem de dar exatamente o texto novo.
18. **A divisão não prejudicou a qualidade em tarefas reais de programação.** Em 22 tarefas reais e 44 perguntas curtas em dois projetos, a versão dividida quebrou no máximo 0.25 regras a mais por execução, e nunca falhou uma regra de forma consistente. Dois dos seus gatilhos não dispararam para uma tarefa que deviam ter coberto; apertámo-los, e uma repetição leu ambos os ficheiros.
19. **Se a divisão poupa dinheiro depende do que uma tarefa volta a ler.** A poupança é o que sai do núcleo; o custo é o que uma tarefa volta a ler, mais um turno por cada ficheiro que lê. Onde 136 KB saíram do núcleo, as tarefas reais custaram 20% menos. Onde 35 KB saíram do núcleo, e dois ficheiros pequenos dele foram lidos em todas as execuções, custaram 15% mais.
20. **Mantenha no núcleo o que a maioria das tarefas precisa, e junte num só ficheiro os ficheiros pequenos que se leem em conjunto.** Um ficheiro pequeno que toda a tarefa lê não poupa nada: vai parar ao contexto de qualquer modo, e custa um turno por cima.

### Exemplo 1: a primeira divisão (este repositório, novembro de 2026)

> Este repositório mantém os seus ficheiros de instruções, os seus ficheiros temáticos e a pasta de trabalho da otimização locais (ignorados pelo git), por isso os ficheiros aqui nomeados não estão no GitHub. Isso é invulgar: a maioria dos projetos partilha a sua base de conhecimento no repositório, e o init do mod fá-lo por predefinição.

Todos os valores vêm de um repositório, Claude Opus 5.5 com as definições do utilizador, e preços de API. Numa subscrição, o mesmo trabalho conta antes para os limites de uso.

| | Antes | Depois |
|---|---|---|
| Ficheiro de instruções sempre carregado | 91 340 bytes | 12 740 bytes (núcleo) e 13 ficheiros temáticos de 3–11 KB |
| Tokens de prompt de uma execução mínima sem interface | 71 962 | 42 031 (**29 931 a menos por carregamento**) |
| Pontuação do exame, após as correções nas lições acima | 0.96 | **1.00** |
| Custo do exame por pergunta (média) | $0.214 | **$0.12** (44% menos), com 5.5 turnos em vez de 3.1 |

- **O valor dos tokens de prompt é um teto bruto.** Vem de uma execução de cada lado. A poupança líquida por carregamento é cerca de 29 900 tokens menos o que a tarefa lê dos ficheiros temáticos.
- **O Claude Code escreve a sua cache de prompts com a duração de uma hora.** No Opus 5.5 isso custa $8 por milhão de tokens, o dobro do preço de entrada. O custo de uma execução coincidiu com isto ao cêntimo. Um arranque a frio custa por isso cerca de $0.24 menos com o núcleo mais pequeno.
- **O modelo leu o ficheiro temático a que uma pergunta pertencia em 74–76% das execuções.** Onde não leu, na maior parte dos casos respondeu corretamente a partir do núcleo ou do código.
- **As 60 perguntas do exame são tarefas curtas de pergunta e resposta.** Uma longa sessão de trabalho pode mostrar uma proporção diferente.

**O que custou descobrir:**
- **O inventário:** seis agentes em paralelo, cerca de 796 000 tokens no total, mais do que a nossa estimativa anterior para uma execução inteira.
- **Reavaliar a força numa só passagem:** cerca de 164 000 tokens.
- **Escrever o exame:** cerca de 203 000 tokens.
- **As duas execuções de medição:** $0.62.
- **O exame:** cerca de $45, contando as execuções, a classificação, um teste rápido, e uma tentativa de repetição defeituosa que descartámos.

**O custo único do inventário e do exame é real.** Se a otimização se paga a si própria tem de ser medido em trabalho real, não assumido; uma semana desse trabalho é medida no [Exemplo 5](#exemplo-5-uma-semana-de-trabalho-real-após-a-divisão-novembro-de-2026).

### Exemplo 2: condensar a mesma base de conhecimento (novembro de 2026)

Dois dias após a divisão, a base de conhecimento tinha crescido para 115 KB. Corremos nela a fase 2, com cuidado, como [o método](#o-método) descreve, numa cópia em sandbox: uma chamada a modelo por ficheiro, cada uma devolvendo o texto novo e o seu registo de alterações.

O que resultou:
- **44 alterações:** 16 referências nomeiam agora um ficheiro, 14 repetições tornaram-se um apontador para o ficheiro que contém a regra, 9 passagens desatualizadas e 5 verbosas.
  - Uma das passagens desatualizadas era um erro real no núcleo: ainda contava os idiomas de antes de um ser acrescentado.
- **Só 0.6% mais pequena** (654 bytes de 114 KB). O núcleo não ficou nada mais curto. O ganho é qualidade, não tokens.
- **A análise da base de conhecimento tinha previsto isto.** Essa análise é agora a skill `forge-kb-check` (veja [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pt.md)). O seu veredito sobre o núcleo era "arrumar à mão", não "dividir" nem "condensar".
- **28 dos 1 162 itens do inventário tiveram o texto tocado.** Uma passagem independente encontrou 27 deles no texto novo, reformulados ou fundidos. O 28.º era uma frase de história, removida de propósito e registada. Nenhuma regra foi enfraquecida.
- **Saltámos o exame completo.** Pela nossa própria regra só corre em ficheiros que encolhem pelo menos 10%, e nenhum encolheu.
- **O custo:** $7.90 (o inventário do que fora acrescentado desde a divisão $1.45, a condensação $5.56, a verificação independente $0.89).

**O que aprendemos:** condensar uma base de conhecimento acabada de dividir e mantida à mão ganha pouco. Esperávamos que compensasse numa que tivesse crescido sem controlo durante muito tempo. Num segundo projeto, maior, também não compensou (abaixo).

### Exemplo 3: um segundo projeto, maior (novembro de 2026)

Experimentámos os mesmos passos numa cópia de um segundo projeto, maior. É privado, por isso aqui só se dão números; os seus ficheiros, inventários e relatórios ficam na sandbox. O seu ficheiro de instruções do núcleo tinha crescido para 50.8 KB, 3.3 vezes o limite de tamanho predefinido de 15 KB. Os seus ficheiros temáticos continham mais 1.56 MB.
- **Fase 1 no núcleo** (uma movimentação palavra por palavra para ficheiros temáticos novos):
  - O mapa da divisão veio de duas execuções da análise da base de conhecimento, fundidas e decididas por uma chamada a modelo. Um script moveu depois o texto.
  - **O núcleo passou de 50.8 KB para 15.5 KB (−69%).** Sete ficheiros temáticos novos ficaram com o resto, e uma verificação de linhas encontrou as 368 linhas todas.
  - O veredito da análise passou de "dividir mais" para "arrumar".
- **Um erro pelo caminho.** Na nossa primeira tentativa o núcleo saiu com 19.3 KB, porque cada linha nova do mapa levava uma descrição longa: 6 KB por sete linhas. Uma linha do mapa é paga em cada sessão, por isso leva agora só o título e o gatilho.
- **Fase 2, cuidadosa, num ficheiro temático de 25 KB: só 2.2% mais pequeno.**
  - 7 alterações: 3 repetições e 4 passagens desatualizadas. Uma delas era uma contradição real: uma regra antiga contra uma decisão posterior, que a análise também tinha reportado. A decisão posterior ficou, e a alteração foi registada.
  - Dos 216 itens de inventário do ficheiro, 9 tiveram o texto tocado: 7 estão lá, e 2 foram removidos de propósito.
- **Uma verificação melhor.** A nossa verificação de linhas assinalou 3 linhas como não registadas. Só o fim de cada uma tinha mudado, e a alteração registada atravessava várias linhas. Por isso agora repetimos também o registo. Deu exatamente o texto novo, aqui e para os 14 ficheiros do primeiro repositório.
- **O custo:** $4.73 (o mapa da divisão $1.06, a análise $0.45, a fase 2 $3.22).

**O que os dois projetos mostram:**
- a divisão trouxe o grande ganho: −69% do texto sempre carregado aqui, −86% no primeiro repositório;
- uma condensação cuidadosa ganhou pouco em tokens em ambos (0.6% e 2.2%).

As lições 14 a 17 acima vêm destes dois projetos.

### Exemplo 4: testes de comportamento em tarefas reais de programação (novembro de 2026)

O exame do Exemplo 1 fazia perguntas curtas. Este teste deu a ambas as estruturas da mesma base de conhecimento tarefas reais de programação: o mesmo commit, o mesmo prompt, Claude Opus 5.5 com effort high, cada tarefa duas vezes por estrutura, cada execução numa sessão nova sem interface no seu próprio worktree do git.

- **As duas estruturas:**
  - **um ficheiro:** o núcleo com todos os ficheiros temáticos acrescentados palavra por palavra; uma verificação de linhas provou que todas as linhas lá estavam;
  - **dividida:** o núcleo com o seu mapa, e os ficheiros temáticos ao lado.
- **O que medimos:**
  - **Funciona:** as verificações do próprio projeto (aqui verificação de tipos, validação e mais de 711 testes; no segundo projeto a sua compilação e testes).
  - **Seguiu as regras:** uma lista de 8 a 12 regras por tarefa, escrita antes das execuções, classificada por uma chamada cega a modelo que viu os diffs sob letras aleatórias.
  - **O que custou,** e o maior contexto da execução.
  - **Que ficheiros temáticos leu.**
- **A regra do veredito foi fixada de antemão.** A divisão "compensa" se quebrar no máximo 0.5 regras a mais por execução, nunca falhar uma regra de forma consistente (quebrada em ambas as suas execuções enquanto a versão de um ficheiro não a quebrou em nenhuma), funcionar não pior, e não custar mais.

| | Este repositório | O segundo projeto |
|---|---|---|
| Núcleo, um ficheiro / dividido | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Saiu do núcleo | 136 KB | 35 KB |
| Perguntas curtas (custo) | −44% (o exame, Exemplo 1) | −18%; cada estrutura deu 1 resposta mais fraca em 22 |
| Tarefas reais | 3 tarefas × 2 estruturas × 2 execuções | 2 tarefas × 2 estruturas × 2 execuções |
| Tarefas reais, custo | **−20%** | **+15%** |
| Tarefas reais, maior contexto | −29% | +9% |
| Regras quebradas por execução, dividida menos um ficheiro | +0.17 | +0.25 |
| Falhas consistentes | nenhuma | nenhuma |
| Funciona | todas as 12 execuções passaram todas as verificações | todas as execuções classificadas "boa" |
| **Veredito** | **compensa** | **não compensa, só pelo custo** |

**Porque o custo se inverteu:**
- Neste repositório uma tarefa leu 4 ou 5 ficheiros temáticos, 27–46 KB, muito menos do que os 136 KB que a divisão tinha tirado do núcleo.
- No segundo projeto só 35 KB tinham saído do núcleo. Uma tarefa de backend voltou a ler 6 ou 7 ficheiros, um de cada vez, e precisou de 12 a 22 turnos a mais. Cada turno volta a ler o contexto em cache: 1.35 milhões de tokens em cache em vez de 1.0 milhões.
- Dois ficheiros pequenos de regras, de cerca de 3 KB cada, foram lidos em todas as quatro execuções divididas, de backend e de frontend por igual. Na prática toda a tarefa precisa deles; no núcleo teriam custado menos.
- Nas perguntas curtas a divisão foi mais barata em ambos os projetos, porque há poucos turnos e cada chamada leva o núcleo mais pequeno.

**Dois gatilhos falharam, depois corrigidos.** Neste repositório, dois ficheiros temáticos não foram lidos em nenhuma das execuções da tarefa a que pertenciam: uma tarefa alterou um hook existente sem acrescentar um, a outra alterou uma linha que o segundo aspeto do painel também desenha. Nenhuma causou mais regras quebradas do que a versão de um ficheiro. Alargámos ambos os gatilhos para nomearem estes casos, e uma repetição das duas tarefas leu ambos os ficheiros ($4.10).

**Erros na medição:**
- **O avaliador cortou diffs longos.** Os diffs de uma tarefa tinham cerca de 140 KB, porque as palavras de um idioma ficam numa linha longa, e o nosso avaliador cortava a entrada a 60 KB. De início cada execução dessa tarefa foi classificada com 5 regras quebradas, porque o diff "não mostrava" o trabalho. O executor agora emparelha uma linha longa alterada com a sua versão antiga pela chave, e mostra só as entradas que mudaram (cerca de 31 KB, nada cortado). Essa tarefa foi classificada de novo.
- **Uma verificação automática era demasiado estrita.** Esperava um ficheiro de idioma alterado. Uma execução reutilizou antes uma palavra existente, o que o avaliador cego aceitou, com razão.
- **O resultado de uma execução de ensaio ficou na pasta de resultados reais,** por isso a ronda real teria saltado essa pergunta. As execuções de ensaio escrevem agora na sua própria pasta.
- **Um deslize de processo, não uma lacuna de conhecimento:** na repetição, uma execução não correu a verificação de tipos após a sua última edição, e deixou um erro de tipos no seu próprio teste novo. A regra que quebrou está no núcleo, em ambas as estruturas.

**O custo:** cerca de $65 a preços de API: as tarefas reais e a sua classificação $26.0 aqui e $19.6 no segundo projeto, as perguntas curtas $13.7, a repetição dos gatilhos $4.10, e a preparação cerca de $1.6.

**O que significa para uma ferramenta:** dividir é seguro para a qualidade, mas a sua poupança tem de ser estimada antes da divisão. A estimativa pesa o que sai do núcleo face ao que as tarefas do projeto voltariam a ler. Uma parte de que a maioria das tarefas precisa fica no núcleo, e as partes pequenas que se leem em conjunto vão para um só ficheiro.

### Exemplo 5: uma semana de trabalho real após a divisão (novembro de 2026)

A projeção em [Estimar a poupança](#estimar-a-poupança) teve de supor quantos ficheiros temáticos um contexto lê, e quantos turnos isso acrescenta. Uma semana após a divisão do [Exemplo 1](#exemplo-1-a-primeira-divisão-este-repositório-novembro-de-2026), repetimos o trabalho real dessa semana neste repositório a partir das suas transcrições locais, sem uma chamada a modelo. Cada iteração do modelo conta tal como correu, com o núcleo e os ficheiros temáticos lidos até então no seu contexto. Do outro lado está o núcleo num só ficheiro, que leva todos os ficheiros temáticos em cada iteração, ao preço que essa iteração pagou pelo seu prompt.

| | Uma semana de trabalho real (2026-11-22 a 2026-11-29) |
|---|---|
| Contextos que levam a base de conhecimento | 125: 34 sessões principais entre compactações, 82 subagentes, 9 agentes de workflow |
| Iterações do modelo | 5 339 |
| O seu custo real, a preços de API | $603.74, e $22.78 para o advisor |
| Iterações que escreveram o prompt na cache | 6.7% (3.4% nos dois dias que a projeção repetiu) |
| Ficheiros temáticos lidos por uma sessão principal | 2.5 em média, 1 na mediana; nenhum em metade delas |
| Ficheiros temáticos lidos por um subagente | no máximo 1; nenhum em 34 de 91 |
| Turnos que só leram ficheiros temáticos | 29, 0.5% das iterações, $3.20 |
| **Poupança líquida da divisão** | **$122.61, 20.3% do custo real** (32.6% como limite superior, com cada ficheiro temático no tamanho de hoje) |

- **Três a cinco vezes a projeção,** que deu 4–6%. A diferença são os arranques a frio: os subagentes novos, e uma cache expirada durante uma pausa longa, escreveram o prompt inteiro na cache com o dobro da frequência dos dois dias que a projeção repetiu. Uma escrita custa 25–40 vezes uma leitura pelos mesmos tokens.
- **As leituras continuaram poucas.** Metade das sessões principais não leu nenhum ficheiro temático, e os turnos que só liam um foram 0.5% do trabalho. Nenhum dos dois riscos que a projeção nomeou apareceu numa semana inteira.
- **A parte varia com o trabalho.** Ao fim de seis dias era 23.8%. A longa conversa principal do último dia, com várias centenas de milhares de tokens de contexto, levava a base de conhecimento como uma pequena parte do seu prompt, e catorze agentes de tradução leram um ficheiro temático cada um.
- **Os seus limites:** os ficheiros temáticos cresceram durante a semana, e o seu tamanho em cada momento é estimado numa linha reta entre três pontos medidos; a semana não foi típica (muitos subagentes, verificações em direto, traduções); e mede o custo, não a qualidade, que o Exemplo 4 mediu.

### O balanço do otimizador

A skill `forge-kb-optimize` (0.2.0) incorpora a lição do Exemplo 4. Antes de propor uma divisão, estima o balanço para uma sessão do projeto:
- **A amostra:** os 30 pedidos mais recentes do projeto, das suas transcrições locais. O modelo diz que ficheiros dos planeados cada tarefa leria; uma tarefa cujo texto nada diz sobre o seu assunto é deixada de fora. Sem trabalho registado, o modelo escreve ele próprio 15 tarefas típicas.
- **O ganho:** cada ficheiro movido poupa os seus tokens em cada pedido de uma sessão que não o lê.
- **O custo:** uma sessão que o lê paga **4 turnos extra**, cada um a reler o contexto da sessão; e a linha do mapa de cada ficheiro novo é carregada em cada sessão.
- **As regras:** um ficheiro que metade das tarefas leria fica no núcleo; ficheiros pequenos lidos em conjunto tornam-se um só.
- **O veredito:** propõe-se uma divisão a partir de uma poupança líquida de 10% do que o núcleo custa a uma sessão.

**A calibração, gratuita, nas execuções do Exemplo 4.** Cada execução contou como uma tarefa da amostra, com os ficheiros que realmente leu:

| Turnos extra por leitura | Este repositório | O segundo projeto |
|---|---|---|
| 1 | +66% | +27% |
| 2 | +63% | +17% |
| 3 | +60% | +6% |
| **4** | **+57%: dividir** | **−4.7%: manter** |
| 6 | +52% | −26% |

- 4 é o menor número inteiro que dá a ambos os projetos o seu sinal medido. As próprias execuções levaram 1.8 e 2.9 turnos extra por leitura.
- Com as regras aplicadas, o segundo projeto manteve no núcleo os seus dois ficheiros de regras sempre lidos e não propôs divisão. As três tarefas de programação deste repositório alteravam todas o painel, por isso três ficheiros temáticos foram lidos em todas as execuções, e as regras tê-los-iam mantido no núcleo.
- **Uma amostra de trabalho real importa.** Nas sessões registadas deste repositório (24 delas), nenhum ficheiro temático foi lido por mais de 21% das sessões. Três tarefas que tocam todas a mesma área são uma amostra fraca.

**A validação** (execuções sem interface, $3.23):

| Caso | Resultado |
|---|---|
| O antigo núcleo de um ficheiro deste repositório (91 KB) | "dividir", +49.6%: o núcleo 89.5 → 10.3 KB, 8 ficheiros novos; a escrita moveu 509 de 509 linhas palavra por palavra |
| O núcleo original do segundo projeto (50.8 KB) | "manter como está", +6.2%: as regras de que toda a tarefa precisa ficaram no núcleo; o conselho é subir o limite de tamanho |
| Uma base de conhecimento pequena e arrumada (2.9 KB) | nada a dividir; a passagem completa não encontrou nada a corrigir |
| A base de conhecimento dividida deste repositório | a arrumação corrigiu as 4 referências desatualizadas da análise com 2 edições; o registo repetiu-se exatamente |

Quatro pequenas falhas que as execuções mostraram foram corrigidas: um script iniciado pela ferramenta de shell errada, um subagente que tentou um comando de shell em vez de ler, uma mensagem pouco clara para uma lista de edições vazia, e uma lista que mostrava os primeiros 80 caracteres de uma linha longa, por isso uma alteração a meio dela não aparecia.

**Ficheiros temáticos acima do seu limite de tamanho (0.2.1).** No segundo projeto o núcleo estava em ordem após a divisão, mas os seus ficheiros temáticos tinham crescido até 1.7 MB, 14 deles acima do seu limite de tamanho de 25 KB, e nenhum botão lhes tocava. O otimizador agora divide também esses, a um só nível e por secções, como uma sessão tinha feito primeiro à mão, a pedido do utilizador. O que o projeto, e a sua validação e verificação em direto numa cópia feita antes dessa divisão à mão, mostraram:
- **O espaço do núcleo importa.** Na cópia, o primeiro plano manteve todos os movimentos da divisão à mão e foi muito mais longe: 62 ficheiros novos, cujas frases no mapa teriam levado o núcleo além do seu limite de tamanho. Quatro dos seus itens foram escritos. Informado desde então de quanto espaço tem o núcleo, o plano seguinte propôs 7 ficheiros novos: o núcleo cresceu de 19.1 para 19.6 KB, dentro do seu limite de 20 KB. Dos 13 ficheiros acima do limite, dividiu 5 e manteve 8 inteiros, cada um com a sua razão (uma só secção sem subsecções, ou lido por nenhuma sessão registada).
- **A divisão de um ficheiro temático rende pouco em tokens.** Um ficheiro temático só se paga quando uma tarefa o lê. Cada uma das 5 divisões foi estimada como uma pequena perda, entre 8k e 128k tokens por sessão ($0.00–0.03), e foi proposta só pelo limite de tamanho. O limite de tamanho tem ainda assim uma razão: a ferramenta Read do Claude Code devolve cerca de 25k tokens de uma vez, por isso um ficheiro maior nunca é lido inteiro.
- **A análise andava em círculos.** No projeto, após a divisão à mão, contou 67 repetições: 42 eram títulos que uma divisão deixa no lugar de propósito, 4 eram as linhas de cabeçalho dos ficheiros novos, 1 era a remissão de uma secção movida, 19 eram entradas da mesma forma que a arrumação já tinha mantido duas vezes, e 1 era uma repetição real mantida de propósito. A análise agora deixa de fora os títulos e as linhas de cabeçalho, e um achado que a arrumação mantém é registado e deixado fora do veredito até o seu texto mudar. Na cópia, após as correções, o veredito estabilizou com uma só arrumação.
- **Uma volta, não duas.** O primeiro plano em direto deixou 5 ficheiros acima do limite após a sua divisão, por isso a análise seguinte pediu outro plano. Uma divisão que deixa um ficheiro acima do limite tem agora de o dividir mais ou dizer porque é que esse ficheiro fica inteiro, e uma divisão que a pessoa deixa de fora é registada como mantida inteira.
- **O custo:** a validação numa cópia, $11.21 em execuções sem interface; a verificação em direto, cerca de $5.

### Limites desta experiência

- **Um só modelo.** O exame fez perguntas curtas; o teste de comportamento (Exemplo 4) deu tarefas reais de programação, mas só 2 ou 3 tarefas por projeto, cada uma executada duas vezes por estrutura.
- **O exame correu só no primeiro repositório.** O segundo projeto foi verificado por máquina e por uma passagem independente de um modelo, e participou no teste de comportamento.
- **A fase 2 correu** com cuidado, na base de conhecimento dividida do primeiro repositório e num ficheiro temático do segundo projeto.
- **A estimativa da poupança é uma projeção do trabalho passado,** não uma medição de trabalho feito com a estrutura nova.
- **O avaliador é ele próprio um modelo.**
- **O balanço do otimizador está calibrado em dois projetos** e em meia dúzia de execuções. Após uma divisão, a secção "Topic file reads" da análise mede as leituras reais.
- **A seguir:** sessões de trabalho reais com a estrutura nova, medidas a partir das transcrições locais.

### Para onde vão os dados

- **Tudo corre na sua máquina,** através do seu próprio Claude Code. As chamadas a modelo são as que o Claude Code faz por si; o mod não envia nada para mais lado nenhum.
- **A estimativa da poupança** só lê as transcrições locais do Claude Code do projeto, e não faz nenhuma chamada a modelo.
- **As cópias de segurança, inventários, relatórios, estimativas e resultados do exame** ficam no projeto (`AI/.kb/`).
- **Nada é submetido nem enviado** pelo procedimento.
- **O mesmo vale para as skills do mod** (veja [PRIVACY.md](../PRIVACY.md)).

## Dieta de tokens

### O problema

Cada pedido leva as ferramentas da sessão, não só a conversa: as descrições das ferramentas integradas, uma linha por cada ferramenta que pode ser carregada a pedido (a maioria das ferramentas dos servidores MCP), as instruções dos servidores MCP, a lista de skills, os agentes personalizados. A cache de prompts torna isto barato após o primeiro pedido, não gratuito: é lido da cache em cada pedido, escrito de novo sempre que uma sessão ou um agente começa ou a cache expira, e cada subagente leva a sua própria cópia. Num dado projeto, muito disto nunca é usado.

### O que medimos primeiro

As transcrições locais do Claude Code registam, ao lado da conversa, a forma de cada pedido: os seus blocos de sistema, a sua lista completa de ferramentas e as listas que anexa. Assim, o que um projeto leva e o que usa pode ser medido de graça, sem um pedido à API.

No repositório que medimos (30 sessões interativas ao longo de dez dias, cerca de 12 900 pedidos), o pedido mais recente levava:

| O que cada pedido leva | Tamanho | Nunca usado nessas sessões |
|---|---|---|
| Os esquemas das ferramentas (21) | ~24.2k tokens | 4 ferramentas integradas, ~3.6k tokens |
| A lista das ferramentas carregadas a pedido (366 nomes) | ~3.9k tokens | 15 servidores MCP inteiros, cerca de 110 ferramentas, ~1.2k tokens |
| As instruções dos servidores MCP (5) | ~2.2k tokens | todas |
| A lista de skills (47) | ~6.1k tokens | 42 delas |
| A lista dos agentes personalizados (7) | ~1.1k tokens | a maioria |

Cerca de 4.8k tokens por pedido podiam ser omitidos com segurança (as ferramentas integradas sem uso e as linhas dos servidores sem uso), cerca de 7k com as instruções dos servidores. A cerca de 9 000 pedidos por semana e ao preço de leitura da cache do modelo usado, isso dá aproximadamente $9–13 por semana, mais uma escrita na cache por sessão. É um mínimo: os subagentes levam as mesmas ferramentas.

As mesmas transcrições mostram com que frequência um agente encravou: em 142 sessões interativas em 24 projetos na mesma máquina, uma repetição da nossa regra de ciclo deu **0.28 janelas de "parece encravado" por 10 sessões**. Das quatro, três eram reais (o mesmo tempo limite de MCP quatro ou cinco vezes), uma um caso limítrofe. E quase não encontrou nenhum facto do ambiente que valesse a pena aprender (um programa em falta e a forma que funciona): nenhum foi confirmado em três sessões. A amostra é o trabalho de uma pessoa cuidadosa, sobretudo num modelo grande; outros podem ver mais de ambos.

Por isso, antes de construir, fixámos números de decisão: o sinal de ciclo só receberia um som e uma notificação acima de uma janela de encravamento por 10 sessões, e os factos do ambiente só seriam construídos se se formassem num terço dos projetos com cinco sessões ou mais. Nenhum se verificou: só se construiu o contador do sinal de ciclo, e os factos esperam.

### O que omitir uma ferramenta faz à cache

Verificámos com execuções sem interface num modelo pequeno, cerca de $0.04 no total:

- **Um mod pode retirar uma ferramenta da sessão** (o seu hook `tool.list`): o pedido seguinte leva 3 esquemas a menos, ou, para um servidor MCP, as linhas das suas ferramentas na lista a pedido (92 nomes em vez de 111). As instruções dos servidores ficam: só podem ser medidas.
- **Uma conversa em curso mantém as ferramentas que já declarou** até à sua próxima compactação, e a sua cache aguenta. As ferramentas que só estavam listadas saem da lista no turno seguinte, com uma breve nota acrescentada à conversa, não uma reescrita.
- **Uma conversa retomada também não reescreve a sua cache.**
- **Uma linha da lista a pedido custa 10–11 tokens** (40–45 caracteres).

Por isso as ferramentas só são omitidas a um toque, e a página diz que a mudança se aplica a partir da próxima sessão ou compactação.

### Quando uma ferramenta é proposta

Uma ferramenta só é proposta quando, desde o seu último uso, pelo menos 10 sessões interativas ao longo de pelo menos 14 dias passaram sem ela; uma ferramenta rara e cara de perder pede o triplo. A superfície de trabalho, as ferramentas da própria pessoa e a web nunca são propostas.

**Uma lição de a construir:** a medição guarda as 30 sessões mais recentes, e um projeto ativo enche 30 sessões em cerca de uma semana (dez dias no nosso repositório, oito noutro). Assim os "14 dias" nunca poderiam ser cumpridos, e nada seria alguma vez proposto. O histórico completo é grande demais para ser lido vezes sem conta (várias centenas de megabytes a alguns gigabytes de transcrições por projeto). A correção guarda antes um pequeno registo: cada sessão lida, pelo seu dia, e o último dia de uso de cada ferramenta, durante 60 dias. É preenchido pela mesma leitura incremental, e deixa a prova abranger mais dias do que a janela. Numa instalação nova, a primeira proposta chega quando se juntaram duas semanas de histórico.

**O que vimos em direto:**

- A medição leu 362 MB de transcrições em cerca de dois segundos; a leitura seguinte, sem nada de novo, foi instantânea.
- Uma ferramenta omitida desapareceu da lista de ferramentas de uma sessão nova: o registo do motor dizia `6 removed`, e a contagem de ferramentas MCP da decomposição do contexto desceu as cinco ferramentas do servidor omitido.
- Um interruptor atua de imediato: com ferramentas omitidas, o arranque ou o recarregamento de um mod pede de novo ao motor as ferramentas da sessão; a contagem foi e voltou entre os dois números conforme o interruptor era girado.
- Dois comportamentos do motor moldaram o código: o motor pede a lista de ferramentas no máximo uma vez por turno, por isso uma ferramenta reposta logo após ser omitida só volta no turno seguinte; e a leitura que um mod faz da lista de ferramentas salta o hook do próprio mod, por isso a medição deixa de fora o que foi omitido a partir do seu próprio registo.

### Prova das regras para a base de conhecimento

A aprendizagem da base de conhecimento pode agora dar a uma regra sobre um comando ou o ambiente um detetor: padrões sobre os comandos de shell e a sua saída para quando a regra importa, quando se manteve e quando não. O script da aprendizagem só aceita um detetor onde ele se manteve em pelo menos duas das sessões do projeto, e a análise conta cada um nas 30 sessões interativas mais recentes (veja [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pt.md#prova-das-regras)).

Uma validação paga num pequeno projeto com uma armadilha ($0.76 no total, novembro de 2026): duas sessões num modelo pequeno correram os testes com um comando que lá falha, e encontraram a forma que funciona; a aprendizagem, num modelo grande, escreveu a entrada com a sua prova e um detetor, e o script aceitou-o em quatro sessões. A primeira redação da skill fazia do padrão "contradita" do detetor a própria falha que ensinou a regra, o que a confirma; a redação foi corrigida, e uma repetição deu um detetor correto. Quando as sessões não encontraram nenhuma armadilha, a aprendizagem não escreveu nada, como o seu critério diz.

### O que não faz

Não chama nenhum modelo, não altera nada sem um toque, nunca toca nas ferramentas de uma conversa em curso, não escreve nenhum ficheiro para elas, e nunca pára um agente. O que lê e guarda está em [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Compactação num limiar

### O problema

Cada pedido lê a conversa inteira da cache de prompts. Por token é barato, mas paga-se de novo em cada pedido, por isso uma conversa longa custa mais a cada turno. Uma compactação substitui a conversa por um resumo, e cada pedido depois dela leva menos. O Claude Code só compacta por si perto do limite da janela (a 93–97% nas nossas transcrições) ou após cerca de uma hora de inatividade. Numa janela de 1M uma conversa pode levar várias centenas de milhares de tokens muito antes disso.

Uma compactação também tem o seu preço: uma chamada de resumo, uma nova base escrita na cache, uma espera (83 segundos na mediana), e detalhes que se perdem, por isso o Claude pode voltar a ler ficheiros. A pergunta era se compactar mais cedo compensa, e a partir de que ponto.

### O que medimos primeiro

As transcrições locais do Claude Code registam o uso de cada pedido, e cada compactação com os tokens antes e depois dela. Assim a regra podia ser repetida de graça, antes de construir fosse o que fosse:

- **A repetição:** cada conversa principal, pedido a pedido, com a regra verificada no fim de cada turno. As compactações do próprio Claude Code ficam onde estavam, como reinícios reais.
- **O preço de uma compactação inserida:** ler o contexto ao preço de leitura da cache, um resumo do tamanho da mediana das compactações reais (25k tokens) ao preço de saída, e escrever a nova base na cache.
- **A base**, o que um pedido leva logo após uma compactação (sobretudo as ferramentas e as instruções): a mediana das bases vistas após compactações reais, pelo menos o menor pedido da sessão mais o resumo. É a escolha cautelosa; contar só este último valor mudou o resultado em menos de um ponto percentual.
- **A poupança:** cada pedido posterior não paga os tokens que a compactação retirou, ao preço que realmente pagou por eles (leitura da cache, escrita na cache ou entrada), e o mesmo para as chamadas do advisor, até à sua própria entrada.

**O repositório que medimos** (60 dias: 29 conversas principais, 6 362 pedidos, $961 a preços da API com o advisor; 26 compactações reais):

| Limiar | Compactações novas | O seu preço | Poupança (pedidos + advisor) | **Líquido** | Parte do custo | Espera acrescentada |
|---|---|---|---|---|---|---|
| 20% (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1% | 109 min |
| 30% | 42 | $58 | $241 + $44 | **$227** | 23.6% | 56 min |
| 40% | 28 | $39 | $204 + $35 | **$201** | 20.9% | 37 min |
| **50%** | **18** | **$25** | **$149 + $22** | **$146** | **15.2%** | **24 min** |
| 60% | 11 | $16 | $126 + $17 | **$127** | 13.2% | 15 min |
| 75% | 9 | $13 | $76 + $16 | **$79** | 8.2% | 12 min |

**Todos os projetos na mesma máquina** (131 conversas principais, 80 delas numa janela de 1M, 78 778 pedidos, $11 811 a preços da API; 252 compactações reais, 231 delas do próprio Claude Code), com uma guarda de 200k tokens:

| Limiar | Compactações novas | **Líquido** | Parte do custo | Espera acrescentada |
|---|---|---|---|---|
| 30% | 499 | $2 741 | 23.2% | 665 min |
| 40% | 347 | $2 481 | 21.0% | 463 min |
| **50%** | **232** | **$2 062** | **17.5%** | **309 min** |
| 60% | 176 | $1 762 | 14.9% | 235 min |
| 75% | 129 | $1 024 | 8.7% | 172 min |

Fixámos o número de decisão antes da repetição: a funcionalidade só seria construída se um limiar entre 30% e 60% poupasse mais de 10% do custo das conversas principais. Todos o fizeram. Abaixo de 40% a poupança quase não cresce, enquanto as compactações e a espera crescem; 50% continua a ser a predefinição.

**O que a repetição não vê:** os ficheiros lidos de novo após uma compactação, os detalhes perdidos e a qualidade das respostas. Nem as esperas por subagentes em trabalho, que só baixam o número de compactações. Por isso os valores são um limite superior para o dinheiro, e nada dizem sobre a qualidade. É por isso que o painel saiu primeiro com uma sugestão por predefinição (0.2.0); desde a 0.2.1 compacta por si por predefinição, e um interruptor traz a sugestão de volta.

### A regra

- **O limiar:** uma parte da janela de contexto, 50% por predefinição, de 20% a 90% em passos de 5, ou desligado.
- **A guarda:** o contexto tem também de ter crescido 200k tokens acima da última base. Na repetição a base foi de 67–139k tokens, 7–14% de uma janela de 1M, mas 35–70% de uma de 200k, por isso sem a guarda um limiar baixo compactaria uma janela de 200k após cada turno. Com ela, uma janela de 200k quase nunca se qualifica, e aí a compactação do próprio Claude Code basta. Numa janela de 1M a guarda raramente importa acima de 30%.
- **Nunca acima de 90%:** aí a compactação do próprio Claude Code vem primeiro.
- **Só no fim de um turno, com uma medição:** não enquanto um subagente ou uma execução de workflow trabalha (o seu resultado chegaria a uma conversa já resumida), não enquanto uma compactação espera ou corre, e não nos 10 minutos seguintes à última.
- **Por predefinição, por si (desde a 0.2.1):** o mod corre `/compact` ele próprio, sem som nem aviso. Com o interruptor automático desligado, uma sugestão: o `▾` do cabeçalho pulsa, a página do contexto diz quanto poupa por pedido compactar agora (os tokens acima da base ao preço de leitura da cache), e um som e um aviso vêm uma vez por ciclo.
- **Dois perfis:** as opções globais, ou as próprias da sessão, que valem por predefinição desde a 0.2.1. Uma sessão guarda uma cópia de ambos no seu início, por isso uma alteração feita noutra sessão só chega às sessões novas, e um `/resume` continua com o que a sessão tinha.

### O que a verificação em direto mostrou

Uma verificação em direto numa janela de 1M custou cerca de $4.70 no total, a maior parte para encher o contexto:

- **Uma sessão nova** começou em 77.8k tokens (8%), por isso a sua base era 77.8k, e nenhuma sugestão podia vir abaixo de cerca de 28% (base + 200k), fosse qual fosse o limiar.
- **Encher o contexto** lendo três grandes ficheiros de código levou-o a 452k tokens por $3.42. Tínhamos estimado cerca de 220k tokens e $2–2.50: o leitor de ficheiros numera cada linha, e o texto dos ficheiros de tradução é denso em tokens, por isso a leitura chegou a 374k.
- **A sugestão** veio no fim do turno seguinte, a 45% com um limiar de 40%: um aviso de que compactar poupava cerca de $0.07 por pedido (374k tokens acima da base a $0.20 por milhão), o som, o `▾` a pulsar, e a linha amarela na página. O turno depois dela não repetiu nem o aviso nem o som.
- **A compactação por si** correu no fim do turno seguinte, uma vez ligado o interruptor: de 452 567 tokens para 17 005 em 48 segundos, por cerca de $0.41. O pedido seguinte mediu a nova base, 78.1k.

Quatro coisas que nos ensinou, cada uma corrigida antes do lançamento:

- **O mod só decide no fim de um turno**, onde chega uma medição fresca e o Claude está inativo. Ligar o modo automático não fazia nada até a resposta seguinte terminar, o que parecia uma avaria. A linha `Próxima` da página diz agora o que vem quando o contexto já passou o ponto (`no fim da vez: compactação`, `no fim da vez: sugestão`, ou `atingido` quando a sugestão já veio), não só onde está o ponto.
- **Entre uma compactação e o pedido seguinte** ainda não há base. A página dizia `nenhuma ainda`, o que parecia um erro; agora diz `medida no próximo pedido`.
- **O `~` do contexto** (uma estimativa até um pedido o medir) perdeu-se quando a linha do contexto passou para a página, por isso a página mostrava a estimativa como uma medição; voltou.
- **O som da sugestão** seguia a opção global em vez do perfil em vigor, por isso o perfil próprio de uma sessão não o conseguia silenciar; agora segue o perfil, como o aviso já fazia.

### O que não faz

Não lê nenhum ficheiro e não faz nenhuma chamada de rede. Sem o interruptor automático não corre nada: a compactação é sua para confirmar. Com ele, corre `/compact` como se escrito, só no fim de um turno, e nunca enquanto um agente trabalha.

## Sugestões de delegação: modelo e effort para subtarefas

> **Investigação, encerrada.** Nada está construído. Três passos do plano abaixo correram: o teste do transportador ([O que o teste do transportador mostrou](#o-que-o-teste-do-transportador-mostrou)), a escada de modelo e effort ([O que a escada mostrou](#o-que-a-escada-mostrou)) e o teste A/B em tarefas realistas ([O que o teste A/B mostrou](#o-que-o-teste-ab-mostrou)). O teste A/B não encontrou poupança, por isso o último passo não corre.

### A ideia

Quando um pedido pode ser dividido, o modelo poderia entregar partes dele a subagentes, e dar a cada parte um modelo e um nível de effort adequados. Uma pesquisa por ficheiros ou numa base de dados não precisa do modelo mais capaz no seu effort mais alto.

A sugestão chegaria ao modelo de uma de três formas (veja abaixo):
- com o pedido, como uma breve nota que o mod acrescenta;
- nas instruções do projeto;
- ou o próprio mod aplica-a, pelo tipo de agente.

É o oposto magro de um modo "tudo em paralelo":
- aplica-se só quando dividir faz sentido;
- usa poucos agentes;
- cada agente recebe a definição mais barata que ainda faz bem a sua parte.

### Para onde vai o dinheiro

Os valores vêm dos registos locais do Claude Code deste repositório, a preços de API, antes de qualquer alteração:
- **Cerca de 80% do custo era a conversa principal,** e cerca de 20% os subagentes.
- **Mais de metade de todo o custo era reler o contexto da cache de prompts.** Escrever na cache era cerca de um quarto. Toda a saída, raciocínio incluído, era cerca de um quinto.
- **O raciocínio dos subagentes era cerca de 4% do custo.**
- **O modelo nunca escolheu por si um modelo nem um effort para um subagente.** Cada subagente herdou o modelo principal e o effort da sessão.

O que isto significa para os ganhos possíveis:
- **Baixar o effort dos subagentes tem, por si só, um teto pequeno.** Tem um maior apenas se também cortar turnos e leitura, e ainda não o sabemos.
- **Um modelo mais barato para subagentes de pesquisa e investigação tem um teto maior.** Os tokens de um modelo pequeno custam uma fração dos de um grande.
- **A delegação que mantém pequeno o contexto principal visa o maior bloco,** mas é uma hipótese, não uma conclusão. Delegar também custa algo: cada subagente começa a frio, com o prompt de sistema e as instruções do projeto.

### Três formas de transportar a sugestão

1. **Uma linha no ficheiro de instruções do projeto.**
   - As instruções de ferramentas do Claude Code só deixam o modelo definir o effort de um subagente quando o utilizador, as instruções do projeto ou uma skill o pedem, por isso esta é uma fonte aceite.
   - Outras ferramentas que leem `AGENTS.md` veem-na também.
2. **Uma breve nota que o mod anexa a um prompt que uma pessoa escreveu.** Nunca é anexada às mensagens do próprio motor, e fica na conversa, por isso o seu próprio custo também é medido.
3. **Encaminhamento pelo próprio mod, por tipo de agente, sem prompt:** por exemplo, agentes de pesquisa num modelo mais pequeno. Não depende do juízo do modelo.

Um workflow só é iniciado quando o utilizador pede um pelas suas próprias palavras. Uma sugestão pode no máximo fazer o modelo oferecer um.

### O que vamos medir

**Hipóteses:**
- As tarefas de pesquisa num modelo mais pequeno ou com effort mais baixo são respondidas tão corretamente, a um custo total muito menor.
- Os três transportadores diferem na frequência com que o modelo define um modelo ou um effort onde devia, e os deixa onde devia.
- Com a sugestão, o modelo delega as tarefas que se prestam a dividir e não as outras, sem subir o custo total.
- A delegação faz o contexto principal crescer mais devagar.
- A qualidade não desce.

**Passos:**
1. **Um teste do transportador** (feito, veja abaixo): o modelo define um modelo ou um effort, com cada transportador? Este passo não precisa de classificação.
   - Compara também uma sugestão em cada prompt com uma sugestão uma vez por sessão.
   - Verifica se uma permissão dada de antemão no painel basta para iniciar um workflow.
2. **O efeito da compactação** (abandonado após o passo 1): o modelo ainda segue uma sugestão depois de a conversa ser compactada? Se não, o mod poderia repetir a sugestão após uma compactação.
3. **Uma escada de modelo e effort** (feita, veja abaixo):
   - vários modelos e níveis de effort face a uma referência em tarefas de pesquisa;
   - o effort da conversa principal em tarefas simples.
4. **Um teste A/B em tarefas realistas** (feito, veja abaixo): que se prestam a dividir e não, com e sem a sugestão.
5. **Trabalho real** com a opção ligada (abandonado após o passo 4: não há opção).

**Regras para cada passo:**
- Conta o custo total por tarefa (turnos e leitura incluídos), não só os tokens de raciocínio.
- A correção é classificada às cegas, e cada caso corre duas vezes.
- Cada passo tem uma regra de paragem, e o seu orçamento é aprovado antes de correr.
- Os testes correm numa cópia em sandbox sem remoto e sem servidores MCP.

Nada é lançado a menos que as medições mostrem um ganho sem perda de qualidade. Se for lançado, é uma opção, desligada por predefinição. Uma vista de custo por modelo não faz parte dela.

### O que o teste do transportador mostrou

**Como correu.**
- Numa cópia deste repositório sem remoto e sem servidores MCP, pela linha de comandos do Claude Code (`claude -p`), no maior modelo com a sua definição de effort high, com ferramentas só de leitura.
- A sugestão era um breve parágrafo: dividir por subagentes as pesquisas independentes por vários ficheiros; pesquisa simples e leitura no modelo pequeno com effort low; avaliar ou alterar código no modelo médio com effort medium; o modelo grande para raciocínio difícil; fazer por si uma tarefa que não se divide.
- Quatro configurações:
  - sem sugestão;
  - a sugestão como uma linha no ficheiro de instruções do projeto;
  - a sugestão anexada a cada prompt que uma pessoa escreveu;
  - a sugestão anexada uma vez por sessão.
- Dois tipos de tarefa:
  - pequenas em sessões de seis prompts: três pesquisas por ficheiros, três perguntas sobre um ficheiro;
  - três tarefas grandes que se dividem bem por ficheiro, cada uma numa sessão própria, com e sem a sugestão, duas vezes. Eram listar todas as funções exportadas da pasta de código-fonte, mapear o que cada ficheiro de teste cobre, e verificar em 21 ficheiros de tradução a falta de chaves.
- Uma permissão dada de antemão para iniciar um workflow foi experimentada na tarefa de tradução.
- **34 chamadas, $12.73 a preços de API.**

| Configuração | Chamadas | Chamadas que delegaram | Subagentes | Modelo e effort definidos | Custo |
|---|---|---|---|---|---|
| tarefas pequenas, as quatro configurações | 20 | 0 | 0 | – | $4.00 |
| tarefas grandes, sem sugestão | 6 | 0 | 0 | – | $3.39 |
| tarefas grandes, sugestão em cada prompt | 6 | 2 | 9 | 9 de 9 | $3.15 |
| tarefa de tradução, workflow permitido de antemão | 2 | 2 | 2 | 2 de 2 | $2.20 |

**O que encontrámos.**
- **Quando o modelo delegou, seguiu sempre a sugestão.** Todos os 11 subagentes foram iniciados com o modelo pequeno e effort low, como a sugestão dizia. Nos registos anteriores, nenhuma das 346 chamadas a subagentes definiu um modelo ou um effort.
- **Raramente delegou.**
  - Nas tarefas pequenas nunca o fez. É uma decisão razoável: umas poucas pesquisas responderam-lhes.
  - Nas tarefas grandes delegou 2 vezes em 6, e não na mesma tarefa: a primeira execução dividiu a lista de funções, a segunda a verificação das traduções.
- **Delegar custou mais aqui, não menos.** As duas chamadas delegadas foram 4% e 22% mais caras do que a mesma tarefa sem a sugestão (a média de duas execuções), e mais lentas.
  - Um agente de pesquisa integrado já corre no modelo pequeno, por isso defini-lo não mudou nada.
  - Cada subagente começa a frio, e isso custou mais do que o contexto principal mais pequeno poupou.
- **O efeito da sugestão no custo ficou dentro do ruído.**
  - A primeira execução das tarefas grandes foi 27% mais barata com a sugestão, e a repetição 17% mais cara; as duas juntas, 7% mais barata.
  - A mesma configuração variou 25–40% entre duas execuções.
- **Um workflow permitido de antemão nunca foi iniciado.** O modelo iniciou antes um único subagente. Por isso a predefinição continua a ser uma oferta: o modelo pode sugerir um workflow, e a pessoa inicia-o.
- **As respostas coincidiram** em todos os pares. A correção não foi classificada neste passo.

**O que significa.**
- Uma sugestão leva de facto um modelo e um effort aos subagentes, o que nada fazia antes.
- Em tarefas que cabem num prompt, não baixou o custo. Um contexto principal mais pequeno só pode compensar numa sessão longa.
- Essa é a questão para o teste A/B em tarefas realistas (passo 4). O passo da compactação (passo 2) foi abandonado: com a delegação tão rara, não se podia medir uma sugestão a esvanecer-se.

**Erros.**
- **A contagem do custo.** O nosso executor de testes contou primeiro o custo de cada chamada retomada como reportado. Esse valor é o total acumulado da sessão, por isso o orçamento pareceu gasto aos $4 e o executor parou cedo. Uma configuração correu só dois dos seus seis prompts pequenos. Corrigido: cada chamada conta agora a diferença.
- **Uma conclusão precoce.** Lemos os 27% da primeira execução como uma tendência; a repetição mostrou que era ruído.

### O que a escada mostrou

**Como correu.**
- Na mesma cópia em sandbox, cada pergunta numa sessão nova sem interface com ferramentas só de leitura, num dado modelo e effort (`--model`, `--effort`). Os modelos: Claude Haiku 5.5 (pequeno), Sonnet 5.5 (médio) e Opus 5.5 (grande).
- 20 perguntas de pesquisa sobre este repositório (onde está uma função, qual é um valor, o que contém uma lista), cada uma com uma chave de resposta verificada contra o código.
- 10 tarefas simples da conversa principal (o valor de uma função para uma entrada, um resumo de um ficheiro, uma pequena expressão regular ou função).
- Cada pergunta duas vezes em cada definição; as respostas classificadas às cegas, todas as respostas de uma pergunta baralhadas em conjunto.
- **360 execuções e 32 classificações, cerca de $12.40.**

| Perguntas de pesquisa | Pontuação | Custo por execução | Tempo |
|---|---|---|---|
| Modelo pequeno, effort low | 0.90 | $0.002 | 6 s |
| **Modelo pequeno, effort medium** | **0.95** | **$0.002** | 6 s |
| Modelo médio, effort low | 0.95 | $0.024 | 6 s |
| Modelo médio, effort medium | 0.95 | $0.015 | 6 s |
| Modelo grande, effort low | 1.00 | $0.051 | 8 s |
| Modelo grande, effort medium | 1.00 | $0.043 | 10 s |
| Modelo grande, effort xhigh (a referência) | 1.00 | $0.053 | 12 s |

Nas tarefas simples da conversa principal, o modelo grande pontuou 1.00 com effort low, medium e high, e 0.95 com xhigh, onde cometeu um erro real. O medium foi o mais barato, 27% abaixo do xhigh.

**O que encontrámos.**
- **A nossa fasquia é a definição mais barata a menos de 0.05 da referência.** Para pesquisa é o modelo pequeno com effort medium: 97% mais barato e duas vezes mais rápido.
- **Quando o modelo pequeno errou, errou com confiança.** Perante uma pergunta indireta (onde o painel corre um comando como se escrito), respondeu duas vezes que nunca o faz. As falhas do modelo médio foram lacunas, não erros: uma função em falta, uma contagem errada. Onde um erro confiante custa muito, o modelo médio é a escolha mais segura, ainda 55–73% mais barato.
- **O effort não fez diferença ao modelo grande na pesquisa.** Low e medium foram tão exatos como xhigh, com menos turnos e menos tempo. As diferenças de custo entre eles (4–18%) estão dentro do ruído: a definição que corre primeiro paga a escrita da cache de prompts.
- **Nas tarefas simples da conversa principal, o effort xhigh não ajudou.**

**O que significa.** Um modelo mais barato para subagentes de pesquisa, e um effort mais baixo, mantiveram a qualidade nestas perguntas. É o argumento para o passo seguinte, o teste A/B em tarefas realistas. Se também aí se mantiver, a opção de encaminhamento do mod partiria destas definições. Estaria desligada por predefinição, como tudo aqui. O teste A/B não encontrou poupança: o modelo quase nunca delegou ([O que o teste A/B mostrou](#o-que-o-teste-ab-mostrou)).

**Erros.**
- **Duas chaves de resposta eram demasiado estritas.** Puniam as respostas mais completas: uma nomeava uma segunda função que participa, com razão, na decisão, a outra listava também um valor predefinido mantido no código. Na primeira classificação isto pôs a referência em 0.93, abaixo do modelo médio. Verificámos de novo ambas as chaves contra o código, corrigimo-las (as antigas ficam guardadas), e classificámos de novo essas duas perguntas por cerca de $0.20. Uma chave não deve excluir outra resposta correta; o "errado se" deve nomear só um erro real.

**Limites.** Um pequeno repositório, perguntas curtas, duas execuções por definição. O custo de iniciar um subagente não está nestes números; o teste do transportador mediu-o.

### O que o teste A/B mostrou

**Como correu.**
- Cada sessão numa cópia nova deste repositório com a sua base de conhecimento, sem remoto e sem servidores MCP, por `claude -p`, no modelo grande com effort xhigh: a definição que este trabalho pretende tornar mais barata. As ferramentas: leitura, escrita, a shell para os testes, e subagentes; sem workflows.
- Três variantes:
  - **sem sugestão e sem encaminhamento** (a referência);
  - **a sugestão em cada prompt que uma pessoa escreveu,** com as definições da escada: pesquisa e leitura no modelo pequeno com effort medium; avaliar ou ler código, onde um erro confiante custa muito, no modelo médio com effort medium; uma tarefa que não se divide feita na conversa principal;
  - **encaminhamento pelo mod, sem sugestão:** se o modelo iniciar um subagente por si, um mod de teste define o modelo e o effort dele pelo seu tipo (agentes de pesquisa: o modelo pequeno, agentes de uso geral: o modelo médio, ambos com effort medium); os outros agentes herdam.
- 10 tarefas, cada uma uma sessão de dois ou três prompts, moldadas nos pedidos reais deste repositório:
  - 5 que se dividem bem, revisões ao longo do código: onde o mod corre um comando ou um processo e o que acontece quando um falha; as regras das 24 línguas; o que as ferramentas da base de conhecimento escrevem; o que os testes cobrem; as cores e o movimento. As respostas foram classificadas às cegas face a chaves de resposta.
  - 5 que alteram uma coisa: mover uma secção do README, alterar uma etiqueta em inglês, o intervalo do ticker, acrescentar um teste, alterar uma etiqueta em húngaro. Após cada sessão um script verificou a alteração, a verificação de tipos e todos os testes.
- Cada tarefa duas vezes em cada variante: **60 sessões.** As variantes alternaram, por isso a cache de prompts não favoreceu nenhuma. As seis respostas a uma pergunta foram classificadas em conjunto, baralhadas e identificadas por letra: 17 perguntas tinham uma chave.
- **$44.88 pelas sessões e cerca de $2.67 pela classificação, cerca de $47.60 no total,** sob um teto fixo de $80.

| Variante | Custo | Por sessão | Face à referência | Tarefas mais baratas | Pontuação | Subagentes | Contexto principal no pico |
|---|---|---|---|---|---|---|---|
| Sem sugestão, sem encaminhamento | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Sugestão em cada prompt | $15.14 | $0.76 | 4% mais caro | 5 de 10 | 0.97 | 1 | 59k |
| Encaminhamento pelo mod | $15.20 | $0.76 | 5% mais caro | 4 de 10 | 0.97 | 0 | 59k |

A pontuação conta em conjunto as classificações às cegas e as verificações automáticas; 1.00 significa tudo certo.

**O que encontrámos.**
- **O modelo delegou uma vez em 60 sessões.** Com a sugestão, no terceiro prompt da revisão das cores e do movimento, iniciou um subagente no modelo médio com effort medium, como a sugestão dizia, por $0.18. Sem a sugestão nunca delegou, por isso o encaminhamento não teve nada para encaminhar.
- **Nenhuma variante foi mais barata.** Ambas custaram 4–5% mais do que a referência, e cada uma foi mais barata em apenas 4 ou 5 das 10 tarefas. Tarefa a tarefa, a diferença foi de 23% mais barata a 33% mais cara, nos dois sentidos em ambas as variantes. É a dispersão entre duas execuções que o teste do transportador viu (25–40%), não um efeito da variante.
- **A qualidade manteve-se.** Todas as verificações automáticas passaram nas 60 sessões. As classificações às cegas diferiram em uma ou duas respostas incompletas entre as variantes, o que está dentro da inconsistência do próprio classificador (veja Erros).
- **O contexto principal ficou pequeno,** 58–59k tokens no pico em todas as variantes. Não se pôde ver se delegar mantém mais pequeno o contexto de uma sessão longa: não houve nem um contexto grande nem delegação.

**O que significa.**
- Pela nossa regra de paragem (pelo menos 10% mais barato no total e em pelo menos 6 das 10 tarefas, a pontuação no máximo 0.05 mais baixa, nenhuma verificação automática falhada), nem a sugestão nem o encaminhamento ganham. **Nada é construído,** e o passo 5, trabalho real com a opção ligada, não corre: não há opção para ligar.
- Neste tipo de trabalho, o modelo grande escolheu fazer o trabalho no seu próprio contexto, e as respostas mostram que fez bem. Uma poupança pela delegação precisa de delegação, e uma breve sugestão não a provocou.
- A conclusão da escada mantém-se para quem delega de propósito: subagentes de pesquisa no modelo pequeno com effort medium responderam quase tão bem a uma fração do custo.

**Erros.**
- **O formato do classificador.** Quatro das 17 chamadas de classificação não deram uma classificação utilizável: o classificador respondeu em texto simples em vez da estrutura pedida, e identificou as respostas como "Answer A" em vez de "A". O nosso executor não leu nenhuma das duas formas, por isso o primeiro relatório assentou em 13 perguntas. O executor aceita agora ambas, e classificámos de novo as quatro; as chamadas desperdiçadas custaram cerca de $1.
- **A consistência do classificador.** Duas respostas à mesma pergunta, uma da referência e uma com a sugestão, cometeram o mesmo deslize: disseram que nada escreve `.gitignore`, quando a configuração inicial lhe acrescenta uma linha. A classificação final marcou uma como incompleta e passou a outra; uma tentativa anterior, que descartámos, tinha chumbado uma delas. Uma diferença de uma ou duas respostas entre as variantes está dentro deste ruído.
- **A divisão entre a conversa principal e os subagentes.** Uma execução de ensaio mostrou que um subagente que trabalha em primeiro plano nem sempre escreve as suas próprias mensagens no registo da sessão, por isso o registo sozinho pode subcontar os subagentes. O total estava certo. O executor guarda agora também o custo por modelo que o Claude Code reporta no fim.

**Limites.** Um repositório, dez tarefas, duas execuções cada, um modelo com um só nível de effort. Sessões de dois ou três prompts não são longas; uma sessão longa, ou tarefas maiores, podem delegar mais vezes (no teste do transportador, as tarefas grandes delegaram 2 vezes em 6). A sugestão foi com cada prompt; uma sugestão uma vez por sessão não foi experimentada, pois esta já quase não trouxe delegação.

