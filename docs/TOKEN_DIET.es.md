# Dieta de tokens

> **Novedad de la 0.2.0.** Una página del panel que mide lo que cada petición de un proyecto lleva sin usarlo, ofrece omitir las herramientas que el proyecto nunca usa y marca un agente que choca una y otra vez con el mismo error. Lee solo archivos de tu máquina, no llama a ningún modelo y no cuesta tokens. Solo cambia algo cuando pulsas un botón de su página. Lo que aún no está construido figura en [Lo que aún no hace](#lo-que-aún-no-hace).

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="560" alt="Vídeo: la dieta de tokens, 1 minuto 34 segundos"></a><br>Un vídeo de 1:34, narrado en inglés.</p>

Cada petición que envía Claude Code lleva más que tu conversación: las descripciones de sus herramientas, la lista de las herramientas que puede cargar bajo demanda, las instrucciones de los servidores MCP, la lista de skills. La mayor parte está ahí por si hace falta. En un proyecto concreto, mucho de ello nunca hace falta.

La Dieta de tokens mira lo que las sesiones de un proyecto usaron de verdad, lo compara con lo que lleva cada petición y muestra la diferencia, en tokens por petición y como coste semanal. Donde la evidencia es fuerte, ofrece omitir una herramienta o un servidor MCP de las sesiones de ese proyecto.

Cómo lo medimos, y qué otras formas de ahorrar tokens probamos, está en [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.es.md#dieta-de-tokens).

## Contenido

- [Adónde van los tokens](#adónde-van-los-tokens)
- [Primeros pasos](#primeros-pasos)
- [Herramientas](#herramientas)
  - [La medición](#la-medición)
  - [Cuándo se propone una herramienta](#cuándo-se-propone-una-herramienta)
  - [Omitir, conservar, devolver](#omitir-conservar-devolver)
  - [Si hace falta una herramienta omitida](#si-hace-falta-una-herramienta-omitida)
- [El signo de bucle](#el-signo-de-bucle)
- [Los ajustes](#los-ajustes)
- [Ventajas e inconvenientes](#ventajas-e-inconvenientes)
- [La página del panel](#la-página-del-panel)
- [Evidencia de las reglas](#evidencia-de-las-reglas)
- [Seguridad](#seguridad)
- [Coste y datos](#coste-y-datos)
- [Un ejemplo](#un-ejemplo)
- [Lo que aún no hace](#lo-que-aún-no-hace)

## Adónde van los tokens

- **Cada petición lleva las herramientas de la sesión.** La descripción de una herramienta integrada o, para una herramienta cargada bajo demanda, una línea en la lista de tales herramientas; lo mismo para las herramientas de cada servidor MCP; las instrucciones de los servidores MCP; la lista de skills; las descripciones de los agentes personalizados.
- **La caché de prompts lo abarata, no lo hace gratis.** Tras la primera petición de una sesión, estas partes se leen de la caché a una fracción del precio de entrada. Aun así se pagan en cada petición, y se vuelven a escribir en la caché cada vez que arranca una sesión o un agente, o caduca la caché. Cada subagente lleva su propia copia.
- **El panel nunca toca las herramientas de una conversación en curso.** Cambiar las herramientas a mitad de una conversación rompería su caché, y eso cuesta más de lo que ahorra. Una herramienta omitida desaparece desde la próxima sesión, o desde la próxima compactación de la conversación, cuando la caché se reconstruye de todos modos.
- **Una segunda fuente, más pequeña, es un turno atascado:** un agente que ejecuta una y otra vez el mismo comando que falla. El panel lo marca, para que intervengas. No hace nada al respecto por sí solo.

## Primeros pasos

1. Abre la página de optimizaciones del panel con `t`. Su fila **Dieta de tokens** muestra la parte sin usar, por ejemplo `~2.4k sin usar por petición ▸`.
2. Pulsa la fila para abrir su página. Vuelve a medir al abrirse; la primera medición tarda unos segundos.
3. Eso es todo. La página mide una vez al día por su cuenta, poco después de un inicio interactivo, y avisa cuando algo merece un vistazo: un `▲ 2 nuevas` amarillo en la fila, y un `▲` junto a `t` en el árbol.

Un proyecto nuevo muestra `aún hay pocas sesiones: 1 de 3` hasta que se registran tres sesiones interactivas, y no propone nada hasta que haya la evidencia descrita abajo.

## Herramientas

### La medición

- **Lo que carga la sesión** viene del propio Claude Code: la lista de herramientas de la sesión y el desglose de su contexto, ambos leídos en local, sin ninguna petición a la API.
- **Lo que el proyecto usó** viene de las transcripciones del propio Claude Code de este proyecto, en esta máquina: qué herramientas se ejecutaron, en la conversación principal y en cada subagente, qué skills se iniciaron, qué tipos de agente.
- **Sin usar** es lo que la sesión carga y ninguna de las 30 sesiones interactivas más recientes usó. La página lo muestra por grupo, con las herramientas y los servidores MCP uno a uno, los más pesados primero:
  - **herramientas integradas** y **servidores MCP** (un servidor cuenta solo cuando ninguna de sus herramientas se ejecutó): estos se pueden omitir;
  - **instrucciones MCP**, **skills** y **tipos de agente**: por ahora solo medidos.
- **El coste semanal** es la parte sin usar por las peticiones de la conversación principal de los últimos siete días, al precio de lectura de la caché, más una escritura de caché por sesión. Cuenta solo la conversación principal, así que es un mínimo, y la página lo dice (`≥ $1.20 a la semana · estimación`).
- Un tamaño que Claude Code no desglosa se estima a partir del nombre de la herramienta y se marca con `~`.

### Cuándo se propone una herramienta

Una herramienta se propone para omitirla solo con evidencia fuerte:

- **desde su último uso, al menos 10 sesiones interactivas a lo largo de al menos 14 días** pasaron sin ella;
- una herramienta rara pero costosa de echar en falta pide el triple (`NotebookEdit`: 30 sesiones a lo largo de 42 días);
- un servidor MCP se propone entero, y solo cuando ninguna de sus herramientas se ejecutó.

La página guarda un pequeño registro de cada sesión que leyó y del último día de uso de cada herramienta, durante 60 días. Así la evidencia puede abarcar más días que las 30 sesiones que mide, y ninguna transcripción se lee dos veces. En una instalación nueva, la primera propuesta llega cuando se han reunido 14 días de historial.

**Nunca se propone**, sea cual sea la evidencia: la superficie de trabajo (`Bash`, `PowerShell`, `Read`, `Edit`, `MultiEdit`, `Write`, `Grep`, `Glob`, `NotebookRead`), tus propias herramientas (`AskUserQuestion`, el modo plan, la lista de tareas, `Agent`, `Skill`, `ToolSearch`, `Monitor`, `SendMessage`, `ListAgents`) y la web (`WebFetch`, `WebSearch`). Una herramienta que falte de estas empeoraría una sesión al instante.

### Omitir, conservar, devolver

Bajo cada propuesta:

- **`► omitir`** saca la herramienta, o todas las herramientas del servidor MCP, de las sesiones de este proyecto. Se guarda para el proyecto en el almacén propio del panel; no se escribe ningún archivo, nada cambia en git.
- **`✕ conservar`** la conserva, y la página nunca vuelve a proponerla. Su `► omitir` sigue ahí, por si cambias de opinión.
- **`► omitir todas`**, junto al nombre de un grupo, omite todas las propuestas del grupo a la vez.

Lo omitido aparece bajo **Omitido**, con lo que ahorra por petición, y un **`↺ devolver`** bajo cada una; **`↺ devolver todas`** junto a su nombre las devuelve todas. Una vez devuelta, la herramienta vuelve y se conserva desde entonces.

**Cuándo surte efecto:** la lista de herramientas de la sesión cambia al instante, también con un interruptor de la página. Una conversación en curso conserva las herramientas que ya declaró hasta su próxima compactación, para que su caché se mantenga; una herramienta que solo figuraba en la lista sale de ella con una breve nota al modelo. Una sesión nueva arranca sin ellas.

### Si hace falta una herramienta omitida

La sesión ya no la ofrece, y una llamada a ella se rechaza con un motivo. Abre la página y pulsa `↺ devolver`: la próxima sesión la tiene de nuevo. Apagar **Omitir herramientas**, o toda la Dieta de tokens, devuelve todas las herramientas a la vez. Lo mismo ocurre al apagar el mod o quitarlo: lo que omitió solo vive mientras se ejecuta.

## El signo de bucle

- **Qué cuenta:** las últimas 40 llamadas a herramientas de cada agente, también las de la conversación principal. Un error es una llamada que terminó en fallo, identificado por su primera línea reveladora, con rutas, números y direcciones enmascarados, para que se reconozca el mismo error.
- **Qué no es un error:** un permiso que rechazaste, una interrupción (Esc) y una búsqueda que no encontró nada (`grep`, `rg`, `findstr`, `diff`, `test` sin salida).
- **`↻3`**, amarillo, junto al nombre de un agente: el mismo error volvió tres veces en sus últimas llamadas. La línea bajo el nombre lo dice con palabras: `mismo error 3×`.
- **`parece atascado`**: una lectura más estricta, cuando la ventana es larga, se editan muchos archivos una y otra vez, los errores son frecuentes y una buena parte de ellos se repite.
- El signo de la conversación principal vuelve a empezar en tu próximo prompt.
- **Solo observa.** Nunca detiene un turno ni un agente, y no envía ningún mensaje. Es un signo para que mires la transcripción del agente e intervengas.

## Los ajustes

Los tres están activos por defecto, y los tres están en lo alto de la página de la Dieta de tokens y en `/config`.

| Ajuste | Predeterminado | Qué hace |
|---|---|---|
| Dieta de tokens (`tokenDiet`) | activo | Toda la página: la medición, las propuestas, el signo de bucle. Apagado: no se lee ni se mide nada. |
| Signo de bucle (`dietLoops`) | activo | El `↻` junto a un agente. |
| Omitir herramientas (`dietTools`) | activo | Las propuestas y sus botones, y lo omitido. Apagado: no se propone ni se omite nada, y lo omitido vuelve. |

- **Apaga el signo de bucle** cuando tu trabajo repite a propósito un comando que falla, como una larga sesión de depuración que ejecuta la misma prueba una y otra vez.
- **Apaga Omitir herramientas** cuando tu organización gestiona las herramientas de la sesión, o cuando prefieres no cambiarlas en absoluto. La medición se mantiene.
- **Apaga la Dieta de tokens** cuando no quieres que el panel lea tus transcripciones en absoluto.

## Ventajas e inconvenientes

| Lo que ganas | Lo que puede costar |
|---|---|
| Menos tokens en cada petición, y en cada subagente, por herramientas que un proyecto nunca usa | Una herramienta omitida que una tarea posterior habría usado: la sesión rechaza su llamada hasta que la devuelvas |
| Una cifra de lo que lleva la sesión, por grupo, a partir de tu propio trabajo | Las transcripciones se leen en tu máquina (se guardan nombres y recuentos, nunca el texto del trabajo) |
| Un signo cuando un agente choca una y otra vez con el mismo muro | Un signo donde repites un error a propósito (apágalo) |
| Ninguna llamada a un modelo, ningún token, nada cambia sin una pulsación | Una primera propuesta solo tras dos semanas de historial |

## La página del panel

<p align="center"><img src="hud-diet.gif" width="440" alt="La Dieta de tokens en el Forge HUD: cuatro propuestas nuevas en la página de optimizaciones, luego su página; se omiten un servidor y una herramienta, y la herramienta se devuelve"></p>

- **La fila de la página de optimizaciones:** `Dieta de tokens   ~2.4k sin usar por petición ▸`; mientras mide, un spinner; `▲ 2 nuevas` en amarillo para propuestas que aún no has visto, y su `▸` late cuando nada más en la página lo hace.
- **La página de la Dieta de tokens**, de arriba abajo:
  - los tres interruptores, cada uno con una línea sobre él;
  - **Herramientas:** `Sin usar aquí` en tokens por petición, la estimación semanal, los grupos con las herramientas y servidores uno a uno, cada propuesta con `► omitir   ✕ conservar`, una conservada con `se conserva`, y `► omitir todas` junto a un grupo con propuestas;
  - **Omitido**, con `↺ devolver todas` a su lado y `↺ devolver` bajo cada una;
  - **Medido en:** las sesiones y los días en que se basa, y cuándo midió;
  - una nota.
- **En el árbol:** `↻n` junto a un agente, y un `▲` junto a `t` mientras esperan propuestas nuevas.
- **`h` en la página** abre su ayuda, que explica cada fila, signo y botón.

## Evidencia de las reglas

El aprendizaje de la base de conocimiento ahora puede dar a una regla sobre un comando o el entorno un **detector**, y la revisión de la base de conocimiento cuenta cuántas veces tales reglas surgieron, se cumplieron o fueron contradichas en tus sesiones. Una regla que las sesiones contradijeron últimamente se marca con `▲` en la página de la base de conocimiento. Esto forma parte de las herramientas de la base de conocimiento: véase [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.es.md#evidencia-de-las-reglas).

## Seguridad

Lo que la Dieta de tokens nunca hace:

- **llamar a un modelo** ni gastar un token;
- **cambiar algo sin una pulsación:** nunca omite una herramienta por sí sola;
- **tocar las herramientas de una conversación en curso**, lo que rompería su caché;
- **escribir un archivo para las herramientas**, ni tocar tus propias reglas de permisos, ni git;
- **detener un turno o un agente**, ni enviar un mensaje a uno;
- **omitir la superficie de trabajo, tus propias herramientas o la web.**

## Coste y datos

- **Es gratis.** No llama a ningún modelo.
- **Lo que lee:** las transcripciones de Claude Code del proyecto en el que estás, bajo `~/.claude/projects/` (o `CLAUDE_CONFIG_DIR`), solo la parte nueva de cada una desde su última lectura; la lista de herramientas de la sesión y el desglose del contexto, ambos locales.
- **Lo que guarda,** en el almacén propio del panel en esta máquina (`~/.claude/plugins/store/`): por cada una de las 30 sesiones más recientes, los nombres de las herramientas, skills y tipos de agente que usó y sus peticiones al día; el registro de los últimos 60 días (el día de cada sesión, el último día de uso de cada herramienta); la última medición; lo que omitiste, conservaste y viste. Nunca el texto de tu trabajo.
- **Nada sale de tu máquina.**
- **Para quitarlo:** apaga la Dieta de tokens; lo que guarda se elimina con el almacén del mod.

## Un ejemplo

En la máquina donde se construyó, un proyecto midió esto en su primera ejecución en vivo:

- sin usar, por petición: **~15.6k tokens**: 21 herramientas integradas (~3.6k), 15 servidores MCP (~2.1k), las instrucciones de 5 servidores MCP (~2.2k), 46 skills (~7.7k);
- el coste de una semana, al precio de lectura de la caché, solo de la conversación principal: **al menos $13**;
- la medición leyó 362 MB de transcripciones en unos dos segundos.

Son las cifras de una máquina, dadas como ejemplo: las tuyas dependen de las herramientas, los servidores MCP y los skills que tengas instalados, y de cómo trabajes. Las mediciones tras la Dieta de tokens están en [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.es.md#dieta-de-tokens).

## Lo que aún no hace

- **Omitir skills, instrucciones MCP o tipos de agente:** solo medidos.
- **Un sonido o una notificación para el signo de bucle**, y un mensaje ya preparado para un agente atascado: la repetición de nuestras propias sesiones encontró muy pocos turnos atascados para justificarlos, así que solo se construyó el signo.
- **Hechos del entorno aprendidos de los errores** (por ejemplo, un programa que falta y la forma que funciona): previsto, pero demasiado raro en nuestras propias sesiones para construirlo por ahora.
- **Un modo automático** que omita una herramienta sin una pulsación: no previsto.
