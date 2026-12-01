# Base de conocimiento

> **Novedad de la 0.2.0.** Cuatro skills y una página del panel configuran, revisan, hacen crecer y optimizan las instrucciones que Claude Code carga en cada sesión de un proyecto. Solo se ejecutan cuando tú los inicias, o cuando activas una de dos opciones que están apagadas por defecto. Lo que aún no está construido figura en [Lo que aún no hace](#lo-que-aún-no-hace).

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="560" alt="Vídeo: la base de conocimiento, 1 minuto 19 segundos"></a><br>Un vídeo de 1:19, narrado en inglés.</p>

Claude Code carga el archivo de instrucciones de un proyecto en cada sesión. Es `CLAUDE.md`, junto con todos los archivos que importa. Cada subagente de propósito general y cada agente de workflow lo vuelve a cargar. Un archivo así tiende a crecer hasta que la mayor parte trata de tareas distintas de la que se tiene entre manos.

Una base de conocimiento lo mantiene pequeño. Tiene dos partes:
- un **núcleo** que toda tarea necesita;
- **archivos de tema** que una tarea lee solo cuando los necesita.

El núcleo contiene un **mapa**, que nombra las tareas que deben leer cada archivo de tema.

El método que hay detrás, las mediciones y lo que cuestan están en [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.es.md#optimización-de-la-base-de-conocimiento).

## Contenido

- [La estructura](#la-estructura)
- [Por qué mantener pequeño el núcleo](#por-qué-mantener-pequeño-el-núcleo)
- [Primeros pasos](#primeros-pasos)
- [Los skills](#los-skills)
  - [forge-kb-init: configurarla](#forge-kb-init-configurarla)
  - [forge-kb-check: ¿está en forma?](#forge-kb-check-está-en-forma)
  - [forge-kb-learn: hacerla crecer](#forge-kb-learn-hacerla-crecer)
  - [forge-kb-optimize: dividirla donde compensa, ordenarla](#forge-kb-optimize-dividirla-donde-compensa-ordenarla)
- [Evidencia de las reglas](#evidencia-de-las-reglas)
- [Los dos ajustes de la política](#los-dos-ajustes-de-la-política)
- [La página del panel](#la-página-del-panel)
- [Seguridad](#seguridad)
- [Requisitos](#requisitos)
- [Coste y datos](#coste-y-datos)
- [Lo que aún no hace](#lo-que-aún-no-hace)

## La estructura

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

- **El núcleo es `AGENTS.md`**, y `CLAUDE.md` solo lo importa, porque otras herramientas de programación también leen `AGENTS.md`.
- **El mapa es lo que hace que funcione.** Cada fila nombra un archivo de tema y las tareas que deben leerlo primero, por ejemplo «tocar el flujo de pagos, o un reembolso». Nombra las tareas y el tema, no solo los archivos: en nuestras pruebas, un disparador que nombraba solo archivos no se activó ante una tarea que trataba de su tema.
- **«Always»** (siempre) contiene unas pocas reglas de una línea que toda tarea debe cumplir, cada una con un puntero al archivo con los detalles. Una regla costosa de romper y que atraviesa varios temas va aquí. Una línea así funcionó incluso cuando no se abrió el archivo de tema.
- **Compártela.** Haz commit de `CLAUDE.md`, `AGENTS.md` y `AI/`, para que todos los que trabajan en el proyecto reciban las mismas instrucciones. Solo `AI/.kb/` queda fuera del control de versiones. Esto es lo que configura Init, salvo que pidas otra cosa.

## Por qué mantener pequeño el núcleo

- **Cada línea del núcleo se paga una y otra vez.**
  - Cuando arranca una sesión o un agente, o ha caducado la caché de prompts, el núcleo se escribe en la caché. Claude Code usa la vida útil de caché de una hora, y escribir en ella cuesta el doble del precio de entrada.
  - En cada una de las demás peticiones, el núcleo se lee de la caché a una pequeña fracción del precio de entrada.
- **La ganancia es mayor donde muchos contextos arrancan en frío:** subagentes, agentes de workflow, ejecuciones sin interfaz, una caché caducada. En una conversación larga el núcleo se lee de la caché, que es barata, así que el ahorro allí es pequeño. Aun así, cada sesión gana espacio en su contexto.
- **Leer archivos de tema también cuesta.** Un archivo de tema que una tarea lee permanece en su contexto, y leer puede requerir turnos adicionales. Una división compensa solo cuando los disparadores son precisos. Si cada tarea lee cada archivo de tema, no se ahorra nada.
- **Sin promesas.**
  - No prometemos mejores respuestas.
  - En una suscripción, no podemos decir cuánto más despacio se agotan los límites de uso.

## Primeros pasos

1. **Instala el mod** (véase el [README](README.es.md#instalación)). Los skills vienen con él.
2. **Abre la página.** En la carpeta del proyecto, abre el panel y pulsa `t` (la página de optimizaciones). Mientras la base de conocimiento no esté configurada, su fila dice `sin configurar · ← empieza aquí ▸`. Púlsala.
   - O escribe `/forge-agent-tree:forge-kb-init`: Claude Code lista los skills bajo el nombre del plugin.
3. **Sigue el bloque `Primeros pasos`.** Numera los pasos y marca el que toca: el paso late, y una indicación a su lado lo dice (`← empieza aquí`). Revisar, Aprender y Optimizar se abren cuando Init ha escrito el marco: un núcleo con una política. Un núcleo sin la regla de aprendizaje también cuenta; la página dice entonces que Claude aprende solo si se le pide.
4. **Pulsa `► Init`.**
   - Examina el proyecto y hace unas preguntas en un solo mensaje. Cada pregunta se puede omitir, y «los valores por defecto» también es una respuesta.
   - Luego propone los archivos: su árbol, el propósito y el disparador de cada archivo, y un borrador del núcleo. Aún no escribe nada.
5. **Apruébalo.** Lee la propuesta y pulsa `► escribir` (late, `← cuando Claude haya propuesto`), o ejecuta el skill de nuevo con `write`.
   - `► escribir` aparece en cuanto termina el turno de Init, también tras sus preguntas: la página no distingue las preguntas de una propuesta. Púlsalo cuando Claude haya propuesto los archivos.
   - Si un `write` no escribió nada, `► escribir` vuelve una vez, por si Claude propuso en su lugar. Un segundo `write` que no escribe nada significa que no había nada que escribir, y ya no vuelve.
   - Por qué una segunda pulsación: los permisos de un skill duran solo el turno en que se inició.
   - Un simple «sí» también funciona, pero entonces Claude Code te pide permiso antes de cada escritura.
6. **A partir de entonces** se muestra toda la página:
   - `► rápido` late, con `← siguiente: un primer veredicto`, hasta la primera revisión. Revisa la base de conocimiento y da un veredicto;
   - el aprendizaje la mantiene al día (véase [más abajo](#forge-kb-learn-hacerla-crecer)).

## Los skills

Cada skill se ejecuta como un turno normal de tu sesión, con su modelo, como si lo hubieras escrito tú. Los botones del panel lo escriben por ti. Mientras Claude está ocupado, Claude Code pone la ejecución en cola hasta que termine el turno.

### forge-kb-init: configurarla

`/forge-agent-tree:forge-kb-init [write | answers or wishes]`

Lo que añade una base de conocimiento no es un resumen del código: el código se describe a sí mismo, y una copia se desvía de él. Init escribe tres cosas:
1. **El marco:**
   - el núcleo con su mapa, las reglas para mantenerlo y la regla de aprendizaje;
   - un `CLAUDE.md` que solo importa el núcleo;
   - la política;
   - archivos de tema para las áreas del proyecto.
2. **Lo que solo saben las personas:** para qué sirve el proyecto, las decisiones y su porqué, y lo que no se debe hacer. Viene de tus respuestas, nunca de suposiciones.
3. **Un mapa mínimo del proyecto:** solo lo que cuesta averiguar. Es decir, cómo compilar, probar y ejecutar el proyecto, sus puntos de entrada y una tabla breve de las carpetas principales.

**Los pasos:**
1. **Un examen.** Lee lo que carga Claude Code, los archivos de tema, la política, los archivos de instrucciones de otras herramientas, los manifiestos, la CI, los documentos y carpetas, y el tamaño y la antigüedad del historial.
2. **Una entrevista**, con todas las preguntas omitibles:
   - para qué sirve el proyecto, y para quién;
   - el idioma en que hablarte (por defecto, el que tú escribes) y el idioma de la base de conocimiento (por defecto, inglés);
   - las decisiones tomadas hasta ahora, lo que no se debe hacer y lo que no se construirá;
   - la forma de trabajar;
   - convenciones que el código no muestra;
   - si mantener la base de conocimiento fuera del control de versiones (por defecto, no);
   - el modo de aprendizaje (por defecto, escribe solo).
3. **Una propuesta**, y una parada hasta que la apruebes.
4. **La escritura**: primero una copia de seguridad, luego los archivos, luego la guarda (véase [Seguridad](#seguridad)).

**En un proyecto que ya tiene instrucciones:**
- **Nunca sobrescribe.** Lo que añade va junto al texto existente, y la guarda comprueba que cada línea que había sigue ahí. Una línea también puede haberse movido a otro archivo.
- **Un `CLAUDE.md` con contenido** ve su texto trasladado palabra por palabra a `AGENTS.md`, y pasa a ser la importación.
- **Un `AGENTS.md` o una política existentes se conservan.** Solo se proponen las partes del marco que les faltan, con su propia voz.
- **Los archivos de instrucciones de otras herramientas** (Copilot, Cursor, Gemini) se leen: sus reglas de proyecto se proponen para el núcleo, con su origen. Ninguno se elimina.
- **No divide ni ordena.** Sugiere la revisión, que dice si hace falta alguna de las dos cosas.

**En otro idioma,** cada archivo se escribe en ese idioma, con una excepción: la línea de los límites de tamaño de la política se queda en inglés, porque las herramientas la leen.

### forge-kb-check: ¿está en forma?

`/forge-agent-tree:forge-kb-check [thorough] [model]`

Revisa el núcleo y los archivos de tema, y da un veredicto.

**Qué revisa:**
- **Contado por un script,** con exactitud y gratis:
  - los tamaños, frente a los límites de tamaño del proyecto;
  - repeticiones, palabra por palabra;
  - referencias rotas a archivos y rutas que no existen, y a una sección solo por su título (`see "Sounds"`) cuando esa sección está en otro archivo, como las deja una división;
  - si `AI/.kb/` está ignorado por el control de versiones;
  - qué cambió desde que se registró la base de conocimiento, como una sección nueva añadida al final del núcleo.
- **Juzgado por el modelo:**
  - repeticiones con otras palabras;
  - texto obsoleto;
  - contradicciones;
  - qué partes del núcleo pertenecen a un solo tema: la proporción del núcleo que se podría dividir.
- **Con `thorough`,** también contrasta hasta 10 afirmaciones con el código.

**Solo lee.** Escribe su informe y nada más, bajo `AI/.kb/`: `check-<time>.md` con un `.json` al lado, y `check-latest.json` para el panel.

**Los veredictos:**

| Veredicto | Cuándo | Qué hacer |
|---|---|---|
| ▲ **Dividirlo** | El núcleo supera su límite de tamaño, y la mitad o más se podría dividir. Este veredicto va antes que los demás. | Ejecuta [el optimizador](#forge-kb-optimize-dividirla-donde-compensa-ordenarla): estima primero el balance, y traslada el texto palabra por palabra solo donde compensa. |
| ▲ **Dividirlo más** | Lo mismo, donde ya existen archivos de tema. | Lo mismo. |
| ✓ **Dejarlo así** | El núcleo está dentro de su límite de tamaño, con como mucho 5 hallazgos de repetición u obsolescencia, y sin ningún fallo. | Nada. El informe lista los hallazgos, por si quieres corregirlos. |
| ✓ **Dejarlo así, sobre el límite** | Lo mismo, pero el núcleo supera su límite. | Sube el límite de tamaño del núcleo al valor que propone el informe: el tamaño del núcleo más una décima parte, redondeado hacia arriba a 5 KB. Usa la fila `Límite de tamaño del núcleo` de la página, o edita la línea de la política. |
| ▲ **Ordenarlo a mano** | Más de 5 hallazgos, o un fallo, pero como mucho 10 en total. | Corrige los hallazgos listados (cada uno con `file:line`), o pide a Claude que los corrija. |
| ▲ **Ordenarlo** | Más de 10 en total. | Ejecuta el optimizador con `tidy`: propone una edición para cada hallazgo y aplica las que conservas. |

- **Un fallo cuenta sea cual sea el tamaño:** una referencia rota, una contradicción o una afirmación que el código contradice.
- **Los cuatro últimos veredictos se aplican** cuando el núcleo está dentro de su límite de tamaño, o lo supera con menos de la mitad divisible.
- **Los umbrales** (5, 10 y la mitad) son valores de criterio. Se fijaron con un puñado de proyectos y son los mismos para todos los proyectos.

**Lo que deja fuera del veredicto** (novedad de la 0.2.1):
- **Los encabezados y la línea de cabecera de un archivo dividido** no cuentan como repeticiones: una división deja a propósito el encabezado de una sección trasladada en su lugar antiguo.
- **Un hallazgo conservado a propósito:** un hallazgo que el orden del optimizador dejó como está, con su motivo, se registra en `AI/.kb/kept.json`. El informe lo lista bajo «Kept on purpose», y el veredicto lo deja fuera hasta que cambie su texto. Así el veredicto se asienta tras un orden.
- **Una referencia a través del lugar antiguo de una sección trasladada** sigue llevando allí por el puntero que queda en su lugar. El informe la lista para el orden, que puede apuntarla al archivo nuevo.
- **Los archivos de tema que superan su límite de tamaño** se listan con el paso que los divide (el `plan` del optimizador). Un archivo que un plan dejó entero se lista aparte, con su motivo.

**El ahorro estimado.** El informe también estima lo que habría ahorrado una división. Repite el trabajo interactivo registrado del proyecto a partir de las transcripciones locales de Claude Code, como si la parte del núcleo que se podría dividir ya hubiera estado en archivos de tema.
- Es una proyección, no una medición, y el veredicto no depende de ella.
- Un proyecto sin historial recibe la ganancia por evento (una petición en caché, un arranque en frío, un agente nuevo) y un día de ejemplo, etiquetados como tales.

**Lecturas de archivos de tema.** Donde existen archivos de tema, el informe también cuenta, a partir de las mismas transcripciones locales, cuántas de las sesiones interactivas más recientes (hasta 30) leyeron cada archivo de tema. Un archivo leído en al menos la mitad de ellas, una vez que hay 10 sesiones, se nombra: puede que pertenezca al núcleo. Es una medición, solo se lista, y el veredicto no depende de ella. Solo se cuentan las lecturas del hilo principal, no las de un subagente.

**Dos formas de contar:**
- **`script`** (la predeterminada): cuenta Node. Es exacto y usa menos tokens.
- **`modelo`**: cuenta el modelo por sí mismo, sin necesidad de Node. Cuesta más tokens y es menos exacto.
- Donde falta Node, el skill lo dice y ofrece el modo modelo. Nunca cambia por sí solo.

### forge-kb-learn: hacerla crecer

`/forge-agent-tree:forge-kb-learn [propose | write [items]] [session <id>]`

**El listón.** Una entrada solo entra si una sesión futura no podría averiguarla a partir del código en cinco minutos, y le ahorraría horas. Ejemplos son una medición, un muro con el que se chocó, una alternativa descartada (y por qué) o una trampa. «Nada que merezca guardarse» es una respuesta válida y frecuente.

**El aprendizaje ocurre de dos formas:**
1. **Al final de una tarea, por la regla de aprendizaje del núcleo**, que escribe Init. Claude se pregunta si la tarea enseñó algo que supere el listón. Si es así, Claude lo escribe donde corresponde, con su evidencia, lo registra y termina su respuesta con una línea que dice lo que escribió. En el modo que propone primero, lista los candidatos en su lugar. Si nada supera el listón, no dice nada. Esto no necesita una ejecución aparte.
2. **El skill, para una cosecha deliberada:**
   - de esta sesión desde su última cosecha, hasta la última compactación (lo posterior sigue en el contexto de Claude);
   - o de una sesión pasada del proyecto (`session <id>`).

**Cómo funciona el skill:**
- **Lee un resumen de la transcripción de la sesión:** las palabras de ambas partes, una línea por cada llamada a una herramienta, las primeras líneas de un error y las respuestas de los subagentes. Deja fuera el razonamiento y los resultados de las herramientas. Una sesión larga se lee por partes.
- **Corrige antes de añadir.** Lo que el trabajo demostró erróneo u obsoleto va primero, cada corrección como una entrada propia.
- **Encamina cada candidato:**
  - al núcleo, solo lo que da forma a toda tarea;
  - a un archivo de tema, donde estará el lector cuando lo necesite;
  - a un comentario de código;
  - a la memoria personal del asistente, para la forma en que una persona prefiere trabajar. Solo las lista, no las escribe;
  - o a ninguna parte.

**Los dos modos,** fijados en la política:
- **Escribe solo** (el predeterminado): escribe las entradas y registra cada una en `AI/.kb/learn-log.md`, la más reciente primero. Una corrección conserva el texto antiguo en el registro.
- **Propone primero:** lista los candidatos, numerados, con su evidencia, y se detiene. `► escribir`, o el skill con `write 1 3`, escribe los que conservas.
- **`propose`** siempre lista primero, sea cual sea el modo.

**Vigila lo que escribió** (novedad de la 0.2.0):
- **Un detector para una regla sobre un comando o el entorno** (un programa que falta, una forma o un flag que necesita un comando, una ruta, una versión), nunca para una decisión de diseño. Véase [Evidencia de las reglas](#evidencia-de-las-reglas).
- **Nunca vuelve a añadir lo que quitaste.** Cuando una entrada que el registro dice haber añadido ha desaparecido de la base de conocimiento, y el optimizador no la movió ni la reescribió, el aprendizaje entiende que la quitaste tú, y no la vuelve a añadir.

**Lo que nunca hace:**
- **Nunca quita ni revierte una decisión de una persona**, como una regla que fijaste o un «won't do». En su lugar te lista la decisión.
- **Nunca hace commit.**

### forge-kb-optimize: dividirla donde compensa, ordenarla

`/forge-agent-tree:forge-kb-optimize [plan [topic files] | write [numbers] | tidy | tidy full [go] | tidy write [numbers]]`

Hace dos cosas, y escribe solo tras tu aprobación:
1. **Dividir:** traslada del núcleo a archivos de tema, palabra por palabra, lo que solo necesitan algunas tareas, donde el balance compensa. También divide los archivos de tema que superan su límite de tamaño.
2. **Ordenar:** corrige lo que encontró la revisión (repeticiones, texto obsoleto, referencias rotas) o, si se lo pides, recorre cada línea.

**Por qué estima primero.** Sacar texto del núcleo ahorra sus tokens en cada petición de una sesión que no lo lee. Una sesión que sí lo lee paga de vuelta los tokens del archivo, y cada lectura requiere turnos adicionales, cada uno de los cuales relee todo el contexto. En nuestras pruebas una división ahorró un 20 % en un proyecto y costó un 15 % más en otro: allí salió poco del núcleo, y la mayoría de las tareas leían los archivos nuevos de uno en uno. Por eso el optimizador estima el balance antes de proponer nada, y no propone nada cuando no compensa.

**`plan`** (el predeterminado) solo lee:
1. **Una muestra de las tareas del propio proyecto:** las 30 peticiones más recientes de las transcripciones locales de Claude Code del proyecto (la primera petición real de una sesión, y cada una tras `/clear` o una pausa larga). Con menos de 10, el modelo escribe él mismo 15 tareas típicas, y el informe lo dice.
2. **La pasada del modelo:** un destino para cada bloque del núcleo (se queda, un archivo de tema nuevo, uno existente), el nombre y el disparador de cada archivo nuevo, y para cada tarea de la muestra los archivos que leería. Una tarea cuyo texto no dice de qué trata (una aprobación, un «sigue») se marca como poco clara y se deja fuera.
3. **Las reglas, por un script:**
   - un archivo que leería la mitad de las tareas o más se queda en el núcleo;
   - dos archivos leídos juntos por al menos el 70 % de las tareas que leen cualquiera de ellos, uno de menos de 3 KB, pasan a ser uno;
   - un archivo de menos de 2 KB se une al archivo con el que más se lee, o se queda en el núcleo;
   - también se cuenta la fila de cada archivo nuevo en el mapa: se carga en cada sesión.
4. **El balance:** para cada archivo nuevo, sus tokens en cada petición de una sesión que no lo lee, frente a 4 turnos adicionales del contexto de la sesión donde se lee. La longitud y el contexto de la sesión son las medianas del propio proyecto, a partir de sus transcripciones; con menos de 3 sesiones registradas, valores por defecto (40 peticiones, un contexto de 80k tokens), y el informe lo dice. Los 4 turnos por lectura se calibraron con ejecuciones medidas de dos proyectos. Donde ya existen archivos de tema y hay suficientes sesiones registradas, se usan sus proporciones de lectura medidas.
5. **El veredicto:** «dividirlo» cuando el ahorro neto alcanza el 10 % de lo que cuesta el núcleo a una sesión; si no, «dejarlo como está» y, donde el núcleo supera su límite de tamaño, el consejo de subir el límite.

El informe (`AI/.kb/optimize-<time>.md`) da el núcleo antes y después, los archivos nuevos con sus disparadores y proporciones, lo que se queda en el núcleo y por qué, y el balance. No muestra el texto de ninguna tarea, solo recuentos y proporciones.

**Archivos de tema que superan su límite de tamaño** (novedad de la 0.2.1). `plan` también toma cada archivo de tema que supera su límite de tamaño, salvo que un plan lo haya dejado entero:
- **El modelo trabaja con el esquema del archivo:** sus secciones y, para una sección que supera el límite, su parte inicial y sus subsecciones. Lee una parte solo donde un encabezado no dice lo suficiente, nunca el archivo entero.
- **Un solo nivel, sin árbol.** Un archivo nuevo se coloca junto a su archivo padre, y el mapa del núcleo lo nombra en la fila del padre, con cuándo leerlo: «Antes de un diálogo, lee también `AI/FRONTEND_DIALOGS.md`.» El encabezado de una sección trasladada se queda en su lugar antiguo, con «Moved word for word to `FRONTEND_DIALOGS.md` on …» debajo, de modo que las referencias antiguas siguen llevando allí.
- **El límite de tamaño decide lo que se propone; la estimación solo informa.** Cada elemento dice lo que la división ahorraría o costaría en tokens por sesión, al precio de lectura de caché. Un archivo de tema se paga solo cuando una tarea lo lee, así que en una base de conocimiento grande una división a menudo ahorra poco, y el informe lo dice: «proposed for the size limit».
- **El espacio del núcleo.** Cada archivo nuevo añade una frase al mapa del núcleo, en cada petición. Al modelo se le dice cuánto espacio le queda al núcleo, y prefiere unos pocos archivos amplios a muchos estrechos. El informe da el tamaño del núcleo con cada elemento: «The core with every item: 19.1 KB → 19.6 KB, its size limit 20 KB».
- **Se queda entero:** un archivo que no se puede dividir (una sección sin subsecciones, o un archivo histórico que ninguna tarea lee) se queda entero, con su motivo. Una división que dejaría un archivo por encima del límite o bien lo divide más, o bien dice por qué ese archivo se queda entero. Una división que dejas fuera de los números también se queda entera, por tu decisión. Cada uno se registra en `AI/.kb/kept.json` y no se vuelve a proponer hasta que crezca una décima parte. Para volver a planificar uno, nómbralo: `/forge-agent-tree:forge-kb-optimize plan AI/FRONTEND.md`. Los informes imprimen ese comando junto a cada archivo que se queda entero.

**`write`** es la aprobación: ejecuta el skill de nuevo con `write`, o pulsa `► escribir`. Para conservar solo algunos elementos, da sus números: `write 2,4` o `write 1-5`. Todo lo que no sea un número o un rango se rechaza, y no se escribe nada. Un script hace el trabajo, sin modelo:
- primero una copia de seguridad;
- los bloques se trasladan palabra por palabra, bajo los encabezados donde estaban; cada archivo nuevo abre con su título y una línea que dice cuándo leerlo; el mapa recibe una fila por archivo, solo con el archivo y su disparador;
- cada archivo conserva sus finales de línea;
- **la comprobación de líneas:** cada línea del núcleo antiguo debe estar en los archivos nuevos palabra por palabra. Ante un fallo, o un error de la guarda, la escritura se deshace y se restaura la copia de seguridad;
- no escribe nada si la base de conocimiento cambió desde el plan;
- tras la división de un archivo de tema, lista las referencias que llegan a una sección trasladada a través de su lugar antiguo (el siguiente orden ofrece apuntarlas al archivo nuevo), y los archivos fuera de la base de conocimiento que nombran un archivo dividido, como un comando o un agente, para revisarlos a mano.

**`tidy`** trabaja a partir de los hallazgos de la última revisión. Si la revisión es anterior al último cambio de la base de conocimiento, pide primero una revisión.
- El modelo propone una edición para cada hallazgo: el texto antiguo exacto, el texto nuevo, el tipo y el porqué.
- **Nunca** inventa una regla, debilita un «must» ni quita una decisión de una persona o una línea de «won't do». Una decisión de diseño se queda incluso donde el código la cumple. Una contradicción se lista para ti, nunca se resuelve. Donde uno de sus lados es la línea de aprendizaje de la política, la fila `Aprendizaje` de la página la zanja de un toque.
- **Puede conservar un hallazgo tal como está,** con su motivo: por ejemplo, dos entradas de la misma forma que registran cosas distintas. `tidy write` lo registra, y la revisión lo deja fuera hasta que cambie su texto.
- Recibes una lista numerada. `tidy write`, con los números que conservas (ninguno: todos), o `► escribir`, las aplica: una copia de seguridad, cada edición solo donde su texto antiguo aparece exactamente una vez, la repetición del registro (las ediciones aplicadas al texto antiguo deben dar exactamente el texto nuevo), la guarda y un registro de cambios (`AI/.kb/changes-<time>.md`).

**`tidy full`** es la pasada cuidadosa por cada línea de cada archivo, solo a petición: un subagente por archivo, con las mismas reglas y una comprobación más, que cada línea antigua se conserve o quede justificada por una edición.
- **Cuándo compensa:** solo tras una gran reforma, como muchos documentos fusionados, el primer orden de un proyecto antiguo o una gran división. En una base de conocimiento mantenida a mano aporta poco: en nuestra medición redujo una un 0.6 %, y su valor fueron unas pocas correcciones, una de ellas un error real que la revisión no había visto.
- **Lo que cuesta:** unos $3–6 para una base de conocimiento de 115 KB, más para una mayor. Por encima de 200 KB se detiene primero con su estimación, y `tidy full go` (o `► ir` en la página) la ejecuta.
- **Qué vigilar:** lee la lista numerada antes de aprobarla. Reescribe texto, y las contradicciones te toca decidirlas a ti.

**Lo que no hace:** no crea un árbol (cada archivo de tema se queda un nivel por debajo del mapa del núcleo), no hace commit y no se ejecuta por sí solo: ninguna opción lo inicia. La pasada completa solo retoca la redacción: no divide nada.

## Evidencia de las reglas

Una regla sobre un comando o el entorno se puede contrastar con lo que hacen tus sesiones. El aprendizaje da a una regla así un **detector**, y la revisión cuenta, en tus sesiones, cuántas veces la regla surgió, se cumplió o fue contradicha.

- **Un detector** nombra su regla (el archivo, y las primeras palabras de la regla tal como están allí) y tres patrones:
  - `scope`, sobre los comandos: cuándo importa la regla (`pytest`);
  - `confirm`, sobre un comando así y su salida: la regla se cumplió (`python -m pytest` y sus pruebas pasaron);
  - `contradict`, opcional: la regla no se cumplió, por ejemplo funcionó la forma contra la que advierte. El fallo que enseñó la regla la confirma, así que nunca es el contradict.
- **Se admite solo con evidencia.** El script del aprendizaje conserva un detector solo donde su `confirm` se cumplió en al menos dos de las sesiones más recientes del proyecto, y nombra él mismo esas sesiones. Un patrón debe compilar, tener menos de 200 caracteres y no contener un grupo repetido con una repetición dentro (que podría ejecutarse sin fin). Un detector que no cumple esto se deja fuera, y la regla queda como estaba escrita.
- **Una vez admitido, queda fijo.** Después solo puede cambiar su `contradict`: una corrección solo puede sacar una regla de la evidencia, nunca inventarla. Un detector nuevo necesita un id nuevo.
- **La revisión lo cuenta**, con el script, sobre las 30 sesiones interactivas más recientes: una sección **Evidencia de las reglas** en su informe, una tabla de las reglas con en cuántas sesiones surgió, se cumplió y fue contradicha cada una, y las reglas que nunca surgieron. Una regla contradicha más recientemente de lo que se cumplió por última vez es un hallazgo, a partir de 10 sesiones: puede estar obsoleta. El veredicto no depende de ello.
- **El panel** lo muestra bajo `Última revisión`: `reglas  12 vigiladas · ▲ 1 contradicha`.
- **Los detectores son locales,** en `AI/.kb/detectors.json`, junto al estado de las demás herramientas. El modo modelo de la revisión (sin Node) no cuenta ninguno.

## Los dos ajustes de la política

La política (`AI/README.md`) pertenece al proyecto. Dice:
- qué merece anotarse, y adónde va;
- qué forma toma una entrada: la regla o el hecho, el porqué y cómo lo sabemos (medido, leído o inferido);
- corregir antes de añadir;
- cómo escribir.

Dos de sus líneas son ajustes que leen las herramientas:

```text
This project's setting is **writes on its own**.
This project's size limits are **15 KB** for the core and **25 KB** for a topic file.
```

- **El modo de aprendizaje** es `escribe solo` o `propone primero`.
- **Los límites de tamaño:**
  - **Los valores por defecto son 15 KB para el núcleo y 25 KB para un archivo de tema.** Son valores de criterio, no mediciones.
  - **Un proyecto grande y bien organizado puede necesitar un núcleo mayor de forma permanente.** La revisión dice entonces «dejarlo así, sobre el límite» y propone un valor nuevo.
  - **Sin la línea, rigen los valores por defecto.** `► Init` añade la línea junto al texto existente.
- **Cambiarlos:**
  - La página cambia cualquiera de los dos ajustes con una pulsación, y antes hace una copia de seguridad de la política.
  - Los límites de tamaño cambian en pasos de 5 KB, dentro de 5–100 KB para el núcleo y 10–100 KB para un archivo de tema.
  - O edita la línea a mano.
- **Ambas líneas se reconocen solo en inglés, tal como están escritas arriba.** En una base de conocimiento escrita en otro idioma, estas dos líneas se quedan en inglés.

## La página del panel

`t` abre la página de optimizaciones, una fila por cada forma de gastar menos tokens. Su fila `Base de conocimiento` abre esta página. `h` muestra la ayuda propia de la página.

<p align="center"><img src="hud-knowledge.gif" width="440" alt="La página de la base de conocimiento en el Forge HUD: una revisión rápida espera al turno, se ejecuta y cambia el veredicto de ordenarlo a mano a dejarlo así"></p>

| Fila | Qué muestra |
|---|---|
| `Siempre cargado` | Los archivos del núcleo, su tamaño y una estimación de sus tokens. Debajo, `▲ supera el límite de tamaño de 15 KB` cuando el núcleo supera su límite. |
| `Archivos de tema` | Cuántos hay, dónde y su tamaño. `▲ 1 de más de 25 KB` cuando un archivo supera su límite; un archivo que un plan dejó entero no cuenta hasta que crezca una décima parte. |
| `Última revisión` | El veredicto con su signo, y cuándo se ejecutó. Debajo, el ahorro estimado, `por sí solo · ≈$0.31` cuando el mod inició la revisión por sí mismo, y la [evidencia de las reglas](#evidencia-de-las-reglas) (`reglas  12 vigiladas · ▲ 1 contradicha`) donde el aprendizaje escribió detectores. Una contradicción aparece debajo como `▲ 1 contradicción · decides tú`; donde uno de sus lados es la línea de aprendizaje de la política, una línea dice que la fila `Aprendizaje` la zanja de un toque. Mientras haya una contradicción, el veredicto nunca se marca como hecho. |
| `Cambiado desde` | Los archivos editados desde que se registró la base de conocimiento, y los nuevos (`+AI/x.md`). `▲ sección nueva al final: …` cuando el núcleo ha crecido por el final, que no es donde debe ir el conocimiento nuevo. |
| `Revisar  ► rápido  ► a fondo` | Ejecuta la revisión. |
| `Aprender  ► ahora  ► proponer` | Ejecuta el aprendizaje. `► ahora` escribe o lista, según el modo del proyecto. Debajo está la última entrada del registro de aprendizaje (`último: ✓ 3 entradas`, o `último: nada guardado`). |
| `► Init` | Ejecuta Init. A su lado, `✓ el marco está completo`, o lo que le falta al marco (`falta: la política, …`). Un núcleo sin la regla de aprendizaje lo dice en azul debajo: Claude entonces aprende solo si se le pide, y `► Init` añade la regla. |
| `► escribir` | Aparece cuando `► Init` o `► proponer` ha terminado en esta sesión, y aprueba lo que propuso. |
| `Optimizar  ► plan  ► ordenar  ► todo` | Ejecuta el optimizador: un plan que divide el núcleo y los archivos de tema que superan su límite, un orden a partir de la última revisión, o la pasada completa, que solo retoca la redacción. Debajo, la estimación de la pasada completa según el tamaño de la base de conocimiento, y el último paso (`último: ▲ plan: dividir · 89.5 KB → 10.3 KB · ≈ +50%`, `último: ▲ plan: dividir 5 temas en 7 archivos`, `último: ✓ cambios escritos: 2`, `último: ▲ se quedan así, por aprobar: 31`, `último: nada que corregir · 1 contradicción tuya`). Sus botones esperan una primera revisión. |
| `► escribir`, `► ir` (Optimizar) | La aprobación que espera el último paso del optimizador: `► escribir` tras un plan que dice dividir, una lista de ediciones o hallazgos que se quedan como están; `► ir` para la pasada completa que se detuvo en su estimación. Late. |
| `Aprendizaje  ● escribe solo  ○ propone primero` | El modo de aprendizaje. Una pulsación cambia la línea de la política. Se muestra cuando el proyecto tiene una política. |
| `Límite de tamaño del núcleo  − 15 KB +` | El límite de tamaño del núcleo. Una pulsación cambia la línea de la política. Atenuado, y no un botón, mientras la política no tenga esa línea. |
| `Límite de un archivo temático  − 25 KB +` | Lo mismo, para un archivo de tema. |

- **Al pulsar el botón de un skill:**
  - Mientras Claude trabaja, la fila muestra `‖ en cola`.
  - Cuando empieza la ejecución, la fila muestra un spinner hasta que aparece su resultado.
- **Los signos:**
  - lo que se puede pulsar es cian;
  - `●` marca el valor en uso, y `○` otro valor;
  - `▲` significa que algo merece un vistazo.
- **Bajo cada skill** una línea dice lo que hace con los archivos: `solo lee: …` (Revisar), `escribe en AGENTS.md o AI/; ► proponer pregunta antes` (Aprender), `divide lo que pasa su límite u ordena; ► escribir` y `► todo: solo retoca · ≈ $… · rara vez compensa` (Optimizar), `propone, escribe tras ► escribir; nunca sobrescribe` (Init).
- **Qué late**, de uno en uno: el `► escribir` o `► ir` del optimizador mientras su último paso te espera; si no, `► plan` ante un veredicto «dividir», `► ordenar` ante «ordenarlo» (salvo que solo queden contradicciones, que solo tú puedes zanjar), y luego `► plan` donde un archivo de tema supera su límite de tamaño. Una vez que el optimizador ha respondido a la revisión, descansa hasta la siguiente revisión. Mientras corre el turno de Claude, nada late: una pulsación solo esperaría en la cola. `► todo` nunca late: rara vez compensa.
- **Mientras la base de conocimiento no esté configurada** (un núcleo con una política), un bloque `Primeros pasos` ocupa el lugar de los skills:
  - pasos numerados: `► Init`, luego Revisar, Aprender y Optimizar, atenuados y marcados `tras Init`, sin botón hasta que Init haya escrito el marco;
  - el paso que toca late, y una indicación con palabras a su lado lo dice: `← empieza aquí` junto a `► Init`, luego `← cuando Claude haya propuesto` junto a `► escribir`;
  - bajo `► Init`, lo que le falta al marco (`falta: …`); un proyecto sin ninguna base de conocimiento dice «Aún no se carga nada en cada sesión.» sobre el bloque;
  - el modo de aprendizaje y los límites de tamaño aparecen cuando Init ha escrito la política.
  - Si los escribes, todos los skills se ejecutan igualmente: el bloque solo guía.
  - Cuando el marco está configurado, la página se muestra completa, y `► rápido` late con `← siguiente: un primer veredicto` hasta la primera revisión.
  - Con la opción Movimiento apagada nada late; las indicaciones permanecen.

**Sus opciones** están al pie de la página. También están en `/config`, como «Base de conocimiento: …».

| Opción | Predeterminado | |
|---|---|---|
| Revisar con | `script` | Cómo cuenta la revisión cuando la inicia un botón: `script` (Node; exacto, menos tokens) o `modelo` (sin Node; más tokens, menos exacto). `apagado` no muestra cifras en vivo en la página, solo las del último informe, y no ejecuta ninguna automatización. |
| Automatización | activo | Vuelve a contar las cifras de la página una vez cuando arranca una sesión, tras un turno que editó un archivo de la base de conocimiento, y con su temporizador. Un problema pone un `▲` amarillo junto a `t`. Solo lee archivos y no cuesta tokens. |
| Temporizador | 10 minutos | Con la automatización activa, también cuenta cada tantos minutos (0, 5, 10 o 30), para que se vea también una edición hecha en otro editor. |
| Autorrevisión | apagado | Con la automatización activa, cuando encuentra un problema nuevo, el mod inicia `► rápido` por sí mismo. Lo hace una vez por cada estado de la base de conocimiento, cuando Claude está inactivo. **Cuesta tokens**: unos $0.2–0.6 con Claude Opus 5.5 a precios de API. |
| Autoaprendizaje | apagado | Tras compactar la conversación, el mod inicia el aprendizaje al final del turno, una vez por compactación. **Cuesta tokens.** Mientras está apagada, un `▲` tras una compactación avisa de que puede merecer la pena ejecutar el aprendizaje. |

## Seguridad

- **Una copia de seguridad antes de cada escritura.** Init, el aprendizaje, el optimizador y los dos ajustes de la página hacen primero una copia de los archivos que van a cambiar, en `AI/.kb/backup-<time>/`. Los archivos de instrucciones suelen estar sin commit o ignorados, así que no se puede confiar en que git los recupere. Una ejecución que no cambió nada elimina su copia.
- **Una guarda después de cada escritura.** Init y el aprendizaje comparan las líneas de los archivos antes y después.
  - **Para Init, son errores:**
    - una línea eliminada o sustituida (una línea movida a otro archivo es válida);
    - un marcador de posición que queda en el texto;
    - un archivo de tema ausente del mapa;
    - un marco al que le falta una parte.
  - **Para el aprendizaje, son errores:**
    - una decisión de una persona eliminada;
    - un archivo de tema sin fila en el mapa.
  - **Se permite una corrección**, y se lista para el registro.
  - **La división del optimizador** se vigila como la de Init (una línea puede moverse, nunca desaparecer), y su orden como el aprendizaje. Ante un error, él mismo deshace la escritura.
  - **Qué pasa con un error:** el skill lo corrige a partir de la copia de seguridad y vuelve a ejecutar la guarda.
- **Permisos estrechos.** Cada skill puede escribir solo estos archivos:
  - la revisión: `AI/.kb/`;
  - Init y el aprendizaje: `CLAUDE.md`, `AGENTS.md` y `AI/`;
  - e Init también `.gitignore`;
  - el optimizador: `AI/.kb/` (sus respuestas); su script cambia la base de conocimiento solo en un paso `write` que pediste.
  - Nada más está preaprobado: se le aplican las reglas de permisos habituales de Claude Code.
- **La página escribe un archivo:** las dos líneas de la política, con una pulsación, tras una copia de seguridad.
- **Nunca:** un commit, un push, un cambio en el código, ni la ejecución de una compilación o una prueba.

## Requisitos

- **Claude Code 2.1.328 o posterior**, con el mod instalado.
- **Node.js 22.18 o posterior** para los scripts de los skills, que ejecutan TypeScript directamente. Sin él:
  - la revisión ofrece su modo modelo;
  - Init y el aprendizaje continúan sin el script. Siguen haciendo copia de cada archivo antes, pero no hay guarda ni estado registrado, y lo dicen.
- Los skills son skills de agente corrientes. GitHub Copilot CLI los cargó en una prueba, pero solo se admite Claude Code.

## Coste y datos

- **Una ejecución es un turno normal de tu sesión, con su modelo.** Cuesta tokens a precios de API, o cuenta contra los límites de uso de tu plan en una suscripción.
- **Lo que costaron las ejecuciones en nuestras pruebas.** Son ejemplos medidos, no promesas: noviembre de 2026, Claude Opus 5.5, precios de API, un puñado de proyectos.
  - un init: $0.6–1.0;
  - un aprendizaje: $0.25–0.8;
  - una revisión rápida: $0.2–0.6;
  - un plan del optimizador: $0.6–0.75; un orden: unos $0.25; un paso `write`: $0.15–0.45 (el turno; el traslado en sí es un script);
  - una pasada completa: unos $3–6 para 115 KB.
- **La automatización y su temporizador solo leen archivos y no cuestan tokens.** Solo Autorrevisión y Autoaprendizaje inician ejecuciones por sí solas, y ambas están apagadas por defecto.
- **Lo que se lee:**
  - los archivos del proyecto;
  - para el aprendizaje y el ahorro estimado, las transcripciones locales de Claude Code de este proyecto (`~/.claude/projects/<project>/`);
  - para el plan del optimizador, el texto de las peticiones más recientes de esas transcripciones (como mucho 30, cada una recortada a 400 caracteres), como su muestra. Va al modelo de tu sesión como cualquier archivo que lee Claude; su informe contiene solo recuentos.
- **Lo que sale de tu máquina:** nada más allá de las llamadas al modelo de tu propia sesión de Claude Code. Véase [PRIVACY.md](../PRIVACY.md).

## Lo que aún no hace

- **El balance del optimizador es una estimación.** Sus 4 turnos por lectura se calibraron con dos proyectos, y su muestra es el juicio del modelo sobre qué archivos leería cada tarea. Tras una división, la sección «Topic file reads» de la revisión muestra las lecturas reales.
- **Un archivo de tema solo se divide por sus encabezados.** Una sección que supera el límite de tamaño sin subsecciones no se puede dividir, y se queda entera; agruparla a mano bajo subsecciones permite que un plan posterior la divida.
- **La división de un archivo de tema sirve más a su límite de tamaño que a los tokens.** Un archivo de tema se paga solo cuando una tarea lo lee, así que su estimación es orientativa: en nuestro segundo proyecto, la estimación de cada división propuesta fue una pequeña pérdida.
- **Los umbrales y los límites de tamaño por defecto son valores de criterio.** Vienen de un puñado de proyectos, desde uno vacío hasta uno cuyo núcleo había pasado de 50 KB.
- **La parte del modelo en una revisión puede diferir entre ejecuciones.** La parte del script es exacta.
