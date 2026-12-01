# Notas de versão

## 0.2.1 (2026-11-30)

As predefinições da página do contexto, duas alterações na Dieta de tokens e os ficheiros temáticos grandes da base de conhecimento.

- **O otimizador divide ficheiros temáticos grandes:** `► plano` agora também pega em cada ficheiro temático acima do seu limite de tamanho e divide-o por secções, palavra por palavra, em ficheiros do mesmo nível; o mapa do núcleo nomeia cada ficheiro novo na linha do seu ficheiro-pai. Um ficheiro que não se divide, um ficheiro que uma divisão deixaria acima do limite e uma divisão que deixe de fora ficam inteiros, e não voltam a ser propostos até crescerem um décimo. `plan` com o caminho de um ficheiro volta a planeá-lo (ver [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pt.md)).
- **A análise estabiliza após uma só arrumação:** os títulos e a linha de cabeçalho de um ficheiro dividido já não contam como repetições, e um achado que a arrumação mantém de propósito é registado e deixado fora do veredito até o seu texto mudar.
- **A página da base de conhecimento diz o que faz:** as linhas do otimizador nomeiam a divisão dos ficheiros temáticos, e que a passagem completa só reformula; `► plano` pulsa para um ficheiro temático acima do seu limite; uma contradição aparece sob a última análise como decisão sua, e onde é a linha de aprendizagem da política, a página nomeia a linha `Aprendizagem` que a resolve. Enquanto o turno do Claude corre, nada na página pulsa.
- **Um núcleo sem a regra de aprendizagem já não bloqueia a página:** o início guiado termina assim que há um núcleo com uma política. Uma linha azul diz que o Claude então só aprende quando lhe pedem. Depois de um `write` que não escreveu nada, `► escrever` volta só uma vez.

- **Compactação por si por predefinição:** no limiar o mod corre agora `/compact` ele próprio no fim de um turno (o `Por si` da página do contexto está ligado). Desligue-o para ter antes a sugestão. Uma compactação custa uma chamada de resumo, e perdem-se detalhes.
- **As definições desta sessão valem por predefinição:** uma sessão nova começa com `Esta sessão` escolhida na página do contexto, por isso uma alteração feita aí fica nessa sessão. Para alterar as definições também para as sessões novas, escolha primeiro `Global`, ou defina-as em `/config`.
- **A ajuda da página do contexto** di-lo.
- **A Dieta de tokens mantém-se na pasta do projeto:** quando uma opção mudava enquanto o Claude trabalhava numa subpasta do projeto, o mod tomava essa subpasta pelo projeto. A página `Dieta de tokens` não media então nenhuma sessão nem mostrava nada omitido, e as ferramentas omitidas voltavam à sessão até esta ser iniciada de novo. O mod mantém-se agora na pasta em que a sessão começou.
- **A Dieta de tokens, tudo de uma vez:** na página `Dieta de tokens`, `► omitir todas` junto ao nome de um grupo omite todas as propostas desse grupo, e `↺ repor todas` junto a `Omitido` repõe-nos todos.
- **Vídeos:** quatro vídeos curtos, narrados em inglês, mostram a árvore de agentes, a base de conhecimento, a página do contexto e a Dieta de tokens. O README e os três guias ligam-nos.

## 0.2.0 (2026-11-30)

As skills da base de conhecimento, a página das otimizações, a Dieta de tokens e a compactação a partir do painel.

- **Skills da base de conhecimento:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` e `/forge-kb-optimize` criam, verificam, fazem crescer e dividem os ficheiros de instruções que o Claude Code carrega em cada sessão (ver [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.pt.md)).
- **A página das otimizações** (`t`): uma linha para cada técnica, a base de conhecimento, o contexto e a Dieta de tokens, cada uma a abrir a sua própria página.
- **A página da base de conhecimento:** o que cada sessão carrega, o veredito da última verificação, um botão para cada skill, um arranque guiado para uma base de conhecimento nova, os limites de tamanho próprios de cada projeto e opções para verificar ou aprender por conta própria (desligadas por predefinição, porque custam tokens).
- **A Dieta de tokens:** mede o que cada pedido leva consigo e o projeto nunca usa, e omite ferramentas e servidores MCP não usados com um toque (`► omitir`, `↺ repor`). Um agente que volta a bater na mesma falha recebe um `↻` amarelo e a contagem (ver [TOKEN_DIET.md](TOKEN_DIET.pt.md)).
- **Prova das regras:** a aprendizagem escreve um pequeno detetor para cada regra que acrescenta, e a verificação indica as regras que as sessões recentes contradizem.
- **Compactação a partir do painel:** o `▾` antes da parte do contexto abre uma confirmação, `► compactar agora`.
- **Compactação num limiar:** a página do contexto mostra quando compensa compactar. Por predefinição o painel dá uma sugestão (o `▾` pulsa, um som e uma notificação uma só vez); com um interruptor ligado, o mod compacta por si no fim de um turno. As definições podem ser globais ou próprias desta sessão.
- **Cada página tem uma ajuda própria,** e toda a ajuda e página mais alta do que o painel pagina-se com `j` e `k`.
- **As cores das páginas:** o que se pode premir é ciano com o seu sinal; um resultado toma a cor do que significa.
- **A luz corrente das barras** é um tom muito claro da cor da própria barra, mais fácil de ver.
- **Uma compactação é detetada sem ligar o hook `session.compact`,** pelo que o hook de outro plugin nesse evento já não traz um aviso a cada compactação.
- **Os guias** passaram para `docs/` e estão traduzidos nos 24 idiomas do painel, o README também, com uma linha de idiomas no topo; a ajuda de uma página liga ao guia no idioma do painel.

## 0.1.1 (2026-11-23)

Correções de um teste em direto da primeira versão, mais um idioma novo.

- **As mudanças de tema chegam logo ao HUD.** O aspeto (tema, movimento reduzido) é lido a cada segundo, por isso `/theme` volta a colorir o Forge HUD em um segundo, e não em até 10.
- **A linha acima do prompt** (com o painel fechado) é reescrita a seguir à linha do token-weather: a palavra do tempo, a parte do contexto, a linha de evolução e a variação do último turno, com a barra de contexto no lugar das riscas do token-weather. Quando a linha do próprio token-weather está no ecrã, a nossa afasta-se; a parte dos agentes só aparece enquanto algo trabalha ou espera.
- **A paginação com o teclado mantém o anel de foco nos botões de paginação.** Premir `▼` várias vezes continua a paginar, `+ n mais` aterra em `▼`, e o anel já não salta para o `✎` de uma linha nem para a linha de teclas.
- **Uma opção nova, Intervalo entre notificações** (página de notificações e `/config`): o tempo entre duas notificações do mesmo tipo, `0`, `5`, `10` (predefinição), `20`, `30` ou `60` s. Era fixo em 30 s, o que atrasava demasiado um segundo "Vez concluída". A espera do anfitrião segue o intervalo.
- **O fim do turno principal notifica e soa só para um turno que iniciou.** Premir Esc, ou o despertar de uma tarefa em segundo plano ou de um prompt agendado, termina um turno em silêncio.
- **O trabalho que corre através de `/clear` ou `/resume` já não se perde.** As execuções de workflow em curso (inteiras, com os seus agentes concluídos) e os agentes em curso passam para a nova árvore.
- **Um agente à espera da sua permissão passa a aparecer como em espera.** A lista do motor dá um agente assim como a correr durante todo o diálogo, por isso a linha mantinha o spinner. Agora a linha mostra o `‖` amarelo e intermitente cerca de um segundo depois de o diálogo abrir, com a entrada no registo, o sonar e a notificação "Agente à espera", e volta ao trabalho quando responde. No modo automático, as decisões do classificador não mostram espera.
- O **croata** (`hr`) junta-se aos idiomas: 24 no total.
- As notas de versão (este ficheiro) e a linha de versão da ajuda.

## 0.1.0 (2026-11-20)

Primeira versão.

- O painel lateral **Agent Tree // Forge**: os agentes da sessão como uma árvore em direto, com o cabeçalho (modelo, effort, contexto, limites, advisor, equipa), o registo e a linha de teclas.
- Painéis de escolha para o modelo principal, o effort e o advisor, para os novos subagentes e para um subagente em curso; mensagens para um subagente.
- As execuções de workflow como uma linha cada, fechadas ou abertas; a árvore inteira uma página de cada vez.
- O aspeto Forge HUD com o seu movimento, e sons sci-fi.
- Notificações (o canal do próprio utilizador, uma notificação do Windows onde o Claude Code não tem nenhuma), cada evento com o seu interruptor.
- 23 idiomas, temas claro e escuro, um interruptor de movimento reduzido.
- Uma verificação diária opcional de uma versão mais recente, desligada com a opção Atualização automática.
