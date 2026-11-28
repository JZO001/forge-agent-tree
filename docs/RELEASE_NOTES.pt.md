# Notas de versão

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
