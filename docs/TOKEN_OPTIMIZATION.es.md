# Optimización de tokens

Trabajamos en formas de gastar menos tokens en Claude Code sin empeorar las respuestas. Esta página recoge cada técnica abiertamente, para que cualquiera pueda comprobar lo que afirmamos:
- qué hicimos;
- qué medimos;
- qué costó;
- qué salió mal.

Los métodos están escritos para cualquier proyecto. Las cifras vienen de los proyectos que medimos y se presentan como ejemplos.

| Técnica | Estado |
|---|---|
| [Optimización de la base de conocimiento](#optimización-de-la-base-de-conocimiento) | **En el mod desde la 0.2.0.** Cuatro skills y una página del panel configuran la base de conocimiento de un proyecto, la revisan, la mantienen al día y la optimizan (véase [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.es.md)). Una prueba de comportamiento con tareas de programación reales halló que la división es segura para la calidad, mientras que su ahorro dependía del proyecto ([Ejemplo 4](#ejemplo-4-pruebas-de-comportamiento-con-tareas-de-programación-reales-noviembre-de-2026)), y una semana de trabajo real tras la división de este repositorio ahorró el 20 % de su coste ([Ejemplo 5](#ejemplo-5-una-semana-de-trabajo-real-tras-la-división-noviembre-de-2026)), así que el optimizador estima el balance antes de dividir ([El balance del optimizador](#el-balance-del-optimizador)). El método de abajo también funciona a mano. Nada que cueste tokens se ejecuta salvo que lo inicies, o actives una de dos opciones que están apagadas por defecto. |
| [Dieta de tokens](#dieta-de-tokens) | **En el mod desde la 0.2.0.** Una página del panel mide lo que cada petición lleva sin que las sesiones de un proyecto lo usen jamás, ofrece omitir con una pulsación las herramientas y los servidores MCP sin usar, y marca un agente que choca una y otra vez con el mismo error (véase [TOKEN_DIET.md](TOKEN_DIET.es.md)). No llama a ningún modelo y no cuesta tokens. |
| [Compactación a partir de un umbral](#compactación-a-partir-de-un-umbral) | **En el mod desde la 0.2.0.** Al final de un turno, donde el contexto ha llegado a un umbral (50 % por defecto) y ha crecido 200k tokens sobre la última base, el panel compacta por sí solo (activo por defecto desde la 0.2.1) o, con ese interruptor apagado, dice que compactar compensa (véase [CONTEXT.md](CONTEXT.es.md)). Una reproducción de transcripciones reales situó el ahorro en el 15–18 % del coste de las conversaciones principales al 50 %, antes de lo que pierde una compactación. |
| [Pistas de delegación: modelo y effort para las subtareas](#pistas-de-delegación-modelo-y-effort-para-las-subtareas) | **Investigación, cerrada.** Tres pasos están medidos (noviembre de 2026). El modelo sigue la pista cuando delega, pero delega rara vez, y en tareas de un solo prompt delegar no ahorró nada. En preguntas de búsqueda, el modelo pequeño con effort medio quedó dentro de nuestro listón respecto al grande, al 3 % del coste. En una prueba A/B en tareas realistas el modelo delegó una vez en 60 sesiones, y ni la pista ni el enrutado por el mod bajaron el coste ([Lo que mostró la prueba A/B](#lo-que-mostró-la-prueba-ab)). No hay nada construido. |

## Optimización de la base de conocimiento

### El problema

Claude Code carga el archivo de instrucciones de un proyecto en **cada** sesión: `CLAUDE.md`, y `AGENTS.md` a través de él. Cada subagente de propósito general y cada agente de workflow lo vuelve a cargar. Un archivo así crece con el proyecto, hasta que la mayor parte solo es relevante para unas pocas tareas. En el primer repositorio que medimos había llegado a 91 KB, unos 30 000 tokens, cargados en cada sesión y en cada agente.

### El enfoque

- **Un núcleo pequeño** que toda tarea necesita se queda en el archivo de instrucciones.
- **Archivos de tema** (`AI/*.md`) se llevan el resto, un tema por archivo.
- **Un mapa** en el núcleo indica, para cada archivo de tema, las tareas antes de las cuales su lectura es obligatoria.
- **«Always»:** unas pocas reglas que toda tarea debe cumplir, y que atraviesan varios temas, reciben un resumen de una línea en el núcleo, con un puntero a su archivo.

Cómo los skills del mod configuran esto y lo mantienen en forma está en [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.es.md). Este capítulo trata otras dos cosas:
- el método para llevar a esta estructura un archivo de instrucciones existente que ha crecido mucho, sin perder nada;
- cómo saber si el traslado compensó.

### El método

1. **Copia de seguridad.** Cada ejecución copia primero los archivos que va a tocar. Los archivos de instrucciones suelen estar ignorados por git o sin commit, así que no se puede confiar en git para restaurarlos.
2. **Hacer un inventario antes.** Descompón la base de conocimiento en elementos atómicos, cada uno una regla, decisión, hecho, lección, procedimiento o referencia. Cada elemento tiene:
   - un enunciado de una frase;
   - una fuerza: must, should o info;
   - una cita exacta de la fuente, con su línea;
   - una fecha, quién lo decidió y el motivo, cuando el texto los da.

   Un script comprueba que cada cita existe literalmente en la fuente y que cada encabezado y cada párrafo está cubierto.
3. **Fase 1: trasladar literalmente.** Las secciones pasan a archivos de tema sin cambios. Solo el mapa del núcleo, sus resúmenes de una línea («Always») y sus reglas de trabajo son texto nuevo. Un script comprueba después que cada línea no vacía del archivo antiguo sigue existiendo, sin cambios, en los archivos nuevos.
4. **Comparar después.** Como el traslado es literal, la línea citada de cada elemento se puede encontrar de forma mecánica. Su condición de carga viene del mapa:
   - **se queda en el núcleo:** siempre cargado;
   - **relegado:** se carga solo con su disparador;
   - **inalcanzable:** ningún disparador lleva a él;
   - **perdido.**
5. **Fase 2: condensar, con cuidado.**
   - **Lo que se va:** repeticiones, texto obsoleto, referencias a una sección solo por su título y verbosidad.
   - **Lo que se queda:**
     - una decisión de diseño, incluso cuando el código la cumple, porque el código no muestra que sea un requisito;
     - cada regla, número, condición, motivo y fecha.
   - **El registro de cambios:** cada cambio entra en él, con su tipo, el texto antiguo palabra por palabra, el texto nuevo y el porqué.
   - **La comprobación:** un script comprueba que cada línea de los archivos antiguos sigue ahí o queda justificada en el registro. Luego repite el registro: cada cambio registrado, aplicado al texto antiguo, debe dar exactamente el texto nuevo.
6. **Hacer el examen de conocimiento.** Las mismas preguntas van a la base de conocimiento antigua y a la nueva, para ver si el modelo sigue encontrando y aplicando las reglas (detalles abajo).
   - Vale su coste tras una división.
   - Tras una condensación, ejecútalo solo en los archivos que se redujeron al menos un 10 %.

#### El examen de conocimiento

- **Preguntas del inventario antiguo:** unas pocas sobre el núcleo y sobre cada archivo de tema. Nuestro primer examen tuvo 60 preguntas, 8 sobre el núcleo y 4 por cada archivo de tema.
  - **Preguntas de escenario** (44 de las 60): una tarea pequeña y realista cuya respuesta correcta depende de una regla, sin nombrarla. Por ejemplo: «añades `started 3m ago` a la fila de un agente: ¿qué color toman `3m` y `ago`?»
  - **Preguntas de memoria** (16 de las 60).
  - Cada pregunta tiene una clave de respuesta y una condición de «incorrecta si».
- **Dos entornos aislados.** Ambos son clones locales del repositorio sin remoto. Uno contiene el archivo de instrucciones antiguo, el otro el núcleo y los archivos de tema nuevos.
- **Sesiones nuevas sin interfaz.** Cada pregunta se ejecuta en una sesión `claude -p` nueva en cada entorno, dos veces:
  - solo están disponibles las herramientas Read, Grep y Glob;
  - sin servidores MCP y sin sesión guardada.

  El registro de la sesión muestra qué archivos de tema leyó el modelo.
- **Calificación a ciegas.** Una sesión aparte, en una carpeta neutral, califica las cuatro respuestas a cada pregunta con la clave. Las ve bajo etiquetas mezcladas y nunca sabe qué base de conocimiento escribió cuál.
- **Regresión:** la base de conocimiento antigua puntúa al menos medio punto más de media, contando aprobado como 1, parcial como 0.5 y suspenso como 0.

### Estimar el ahorro

El ahorro se puede estimar antes de la división, a partir del propio historial del proyecto, sin llamar a un modelo. Claude Code guarda una transcripción local de cada sesión (`~/.claude/projects/<project>/`). Cada petición al modelo que contiene registra sus tokens:
- escritos en la caché de prompts;
- leídos de ella;
- entrada sin caché;
- salida.

La estimación repite ese trabajo pasado como si el núcleo más pequeño hubiera estado en su lugar.

- **La diferencia por carga (Δ):** cuántos tokens menos lleva la parte siempre cargada. Los tamaños de archivo dan una estimación gratuita; dos ejecuciones breves sin interfaz, una por estructura, la miden.
- **Qué peticiones llevan el archivo de instrucciones:**
  - lo cargan la sesión principal, los subagentes de propósito general y los agentes de workflow;
  - no lo cargan los agentes de búsqueda integrados (como Explore y Plan) ni los agentes de guía.
- **Escrito o leído:**
  - En un arranque en frío, el archivo se escribe en la caché. Eso abarca una sesión o un agente nuevo, la primera petición tras una compactación y una caché caducada. Con la vida útil de una hora, una escritura cuesta el doble del precio de entrada.
  - En cada una de las demás peticiones se lee, a una pequeña fracción del precio de entrada.
  - El uso de cada petición muestra cuál de los dos casos es.
- **El advisor** lee la transcripción reenviada sin caché, así que cada consulta paga el archivo al precio de entrada del modelo del advisor.
- **Lo que vuelve:**
  - Los archivos de tema que lee una tarea permanecen en el resto de ese contexto.
  - Leerlos puede requerir turnos adicionales, y cada turno adicional relee todo el contexto.

**Sin historial** (un proyecto nuevo, o un archivo de instrucciones copiado de otro proyecto), no hay nada que repetir. La revisión muestra entonces:
- la ganancia por evento: una petición en caché, un arranque en frío, un agente nuevo, una consulta al advisor;
- sesiones de ejemplo genéricas, etiquetadas como ejemplos.

También dice que aún no existen datos del proyecto, y que merece la pena ejecutar una estimación real tras unos días de trabajo.

#### Ejemplo: el primer repositorio

Esto es una proyección, no una medición. Toma dos días de trabajo en el repositorio antes de la división ($497 a precios de API) y los recalcula con los tamaños de archivo posteriores.

| Archivos de tema leídos por contexto | Ahorro neto | Sigue siendo positivo mientras las lecturas añadan menos de |
|---|---|---|
| ninguno (el límite superior) | 6.0 % | 12.8 % más de turnos |
| 2 | 5.0 % | 10.7 % más de turnos |
| 4 | 4.0 % | 8.6 % más de turnos |
| los 13 | −0.2 % | nunca: pierde incluso sin turnos adicionales |

- **El límite superior en tokens:**
  - 18 % menos escritos en la caché;
  - 6.5 % menos leídos de ella;
  - 6.8 % menos de entrada del advisor sin caché.
- **Las sesiones principales largas ganan poco.** Su contexto llega a cientos de miles de tokens, así que 30 000 menos es una proporción pequeña, y las lecturas de caché son baratas.
- **Los arranques en frío ganan más:** agentes nuevos, ejecuciones sin interfaz, una caché caducada. En las breves ejecuciones sin interfaz del examen, la estructura nueva costó un 44 % menos por pregunta.
- **Leer todos los archivos de tema pierde.** La división compensa solo cuando los disparadores son precisos.
- **El neto depende de dos cosas aún no medidas en trabajo real:**
  - cuántos archivos de tema lee un contexto;
  - cuántos turnos añade eso.

  Una medición posterior en sesiones reales con la estructura nueva sustituye estas suposiciones. Como toda estimación aquí, se ejecuta solo cuando la pides. Una semana después de la división, lo hizo: [Ejemplo 5](#ejemplo-5-una-semana-de-trabajo-real-tras-la-división-noviembre-de-2026).

### Lo que aprendimos (y lo que debe hacer una herramienta)

1. **Traslada literalmente primero, condensa después.** Un traslado literal se puede demostrar sin pérdidas con un script: 502 de 502 líneas en nuestra primera división. Reescribir no se puede demostrar así, por lo que va en segundo lugar, con un registro de cambios, una vez aprobada la primera fase.
2. **Haz siempre copia de seguridad.** En nuestro primer proyecto los archivos de instrucciones estaban ignorados por git, así que git no los habría restaurado.
3. **Da a los evaluadores del inventario un solo criterio.**
   - Nuestros seis evaluadores, cada uno con su propia porción, calificaron como «must» entre el 12 % y el 85 % de texto descriptivo similar, así que los recuentos no se podían comparar.
   - Reevaluarlo todo de una vez, con un solo criterio y ejemplos compartidos, lo arregló: 703 must, 4 should, 254 info.
4. **«0 inalcanzables» no prueba nada** cuando el mapa y los archivos salen de la misma lista: cada archivo es alcanzable por construcción. Solo las pruebas de comportamiento muestran si un disparador se activa ante una tarea real.
5. **Comprueba las líneas de resumen.** Los resúmenes de una línea del núcleo son texto nuevo. Dos de nuestros primeros siete eran inexactos respecto a la fuente. Las reglas que enunciaron mal:
   - los nombres de modelos y los signos no se traducen;
   - tres signos del clima son la excepción conocida a la regla de una celda.
6. **Nombra un disparador por tema, no solo por archivos.**
   - Nuestro examen halló dos disparadores que nombraban archivos pero no el tema. Una pregunta sobre registrar notificaciones nunca abrió el archivo de notificaciones, así que el modelo no conocía una regla que prohíbe justamente ese hook.
   - Ampliar ambos disparadores lo arregló.
   - Para una regla transversal costosa de romper, un resumen «Always» de una línea en el núcleo funcionó incluso donde no se abrió el archivo de tema.
7. **Una sola puntuación puede ocultar una laguna de conocimiento.**
   - En una pregunta, ambas versiones fallaron la clave estricta. Pero la antigua citó la regla que lo prohíbe y señaló el conflicto, mientras que la nueva no conocía la regla en absoluto.
   - Califica dos cosas por separado: si la respuesta **conoce** la regla, y si la **cumple**.
   - Cuando la tarea entra en conflicto con una regla, señalar el conflicto y preguntar cuenta como correcto.
8. **El examen también descubre desajustes entre la base de conocimiento y el código.**
   - En nuestro examen, la versión nueva abrió una prueba e informó de lo que realmente hace: prueba 7 anchos. El archivo de instrucciones decía «cada ancho de 36 a 120», y la versión antigua lo repetía.
   - Parecía una regresión. Era una regla errónea, y corregimos el texto.
   - Una herramienta debe informar de tales casos como una categoría propia: la base de conocimiento y el código discrepan.
9. **La calificación es ruidosa.** La misma respuesta se calificó «aprobado» una vez y «parcial» otra, según las respuestas calificadas a su lado. Repite cada pregunta, al menos dos veces por versión, y cuenta una regresión solo cuando es consistente.
10. **El ejecutor debe respetar el presupuesto con exactitud.**
    - Nuestra primera repetición contó dos veces el coste de ejecuciones anteriores y se detuvo tras una ejecución. Lo arreglamos.
    - Ejecutar todos los primeros intentos antes de cualquier segundo intento hace que una parada por presupuesto deje igualmente cada pregunta respondida una vez en ambas versiones.
11. **Experimenta en un entorno aislado.** Usa clones locales sin remoto, sin servidores MCP y con herramientas de solo lectura, para que ninguna sesión de prueba pueda hacer push, publicar ni escribir en ninguna parte.
12. **Los subagentes no pueden sustituir a sesiones nuevas.**
    - Un subagente trabaja en la carpeta del padre, recibe las instrucciones como el padre y hereda su enfoque.
    - Solo una sesión separada sin interfaz muestra cómo se comporta una sesión nueva con una base de conocimiento dada, y solo ella informa de sus tokens y coste exactos.
13. **Sé honesto sobre el ahorro.**
    - En la conversación principal el archivo de instrucciones se lee de la caché, lo que cuesta una fracción de céntimo por petición, así que el ahorro allí es pequeño.
    - Es mayor donde arrancan muchos agentes o la caché se enfría, y cada sesión gana espacio de contexto.
    - No prometemos una mejora de calidad.
    - En una suscripción no podemos decir cuánto más despacio se usan los límites.
14. **La gran ganancia es la división. Condensar es una corrección.**
    - En los dos proyectos que medimos, la división redujo el texto siempre cargado un 86 % y un 69 %.
    - Una condensación cuidadosa ganó un 0.6 % y un 2.2 %.
    - Su valor es la corrección: el texto obsoleto, las contradicciones y las referencias erróneas desaparecen.
15. **Así que trabaja en este orden:**
    1. revisar;
    2. dividir, cuando el núcleo supera su límite de tamaño y gran parte de él pertenece a un solo tema;
    3. luego ordenar, a mano o con guía.
16. **Una fila del mapa se paga en cada sesión.** Dale solo el archivo y su disparador. En una de nuestras divisiones, una descripción en cada fila costó 6 KB por siete filas.
17. **Repite el registro de cambios.** Una comprobación de líneas pasa por alto un cambio que atraviesa varias líneas. Aplicar cada cambio registrado al texto antiguo debe dar exactamente el texto nuevo.
18. **La división no perjudicó la calidad en tareas de programación reales.** En 22 tareas reales y 44 preguntas breves de dos proyectos, la versión dividida rompió como mucho 0.25 reglas más por ejecución, y nunca dejó de cumplir una regla de forma consistente. Dos de sus disparadores no se activaron ante una tarea que debían cubrir; los afinamos, y una repetición leyó ambos archivos.
19. **Que la división ahorre dinero depende de lo que una tarea vuelve a leer.** El ahorro es lo que sale del núcleo; el coste es lo que una tarea vuelve a leer, más un turno por cada archivo que lee. Donde salieron 136 KB del núcleo, las tareas reales costaron un 20 % menos. Donde salieron 35 KB del núcleo, y dos archivos pequeños de ellos se leyeron en cada ejecución, costaron un 15 % más.
20. **Deja en el núcleo lo que la mayoría de las tareas necesita, y junta en un archivo los archivos pequeños que se leen juntos.** Un archivo pequeño que lee toda tarea no ahorra nada: acaba en el contexto de todos modos, y cuesta un turno además.

### Ejemplo 1: la primera división (este repositorio, noviembre de 2026)

> Este repositorio mantiene en local (ignorados por git) sus archivos de instrucciones, sus archivos de tema y la carpeta de trabajo de la optimización, así que los archivos que se nombran aquí no están en GitHub. Es algo inusual: la mayoría de los proyectos comparten su base de conocimiento en el repositorio, y el init del mod lo hace así por defecto.

Todas las cifras vienen de un solo repositorio, Claude Opus 5.5 con los ajustes del usuario, y precios de API. En una suscripción, el mismo trabajo cuenta contra los límites de uso.

| | Antes | Después |
|---|---|---|
| Archivo de instrucciones siempre cargado | 91 340 bytes | 12 740 bytes (núcleo) y 13 archivos de tema de 3–11 KB |
| Tokens de prompt de una ejecución mínima sin interfaz | 71 962 | 42 031 (**29 931 menos por carga**) |
| Puntuación del examen, tras las correcciones de las lecciones anteriores | 0.96 | **1.00** |
| Coste del examen por pregunta (media) | $0.214 | **$0.12** (44 % menos), con 5.5 turnos en lugar de 3.1 |

- **La cifra de tokens de prompt es un techo bruto.** Viene de una ejecución en cada lado. El ahorro neto por carga son unos 29 900 tokens menos lo que la tarea lee de los archivos de tema.
- **Claude Code escribe su caché de prompts con la vida útil de una hora.** En Opus 5.5 eso cuesta $8 por millón de tokens, el doble del precio de entrada. El coste de una ejecución coincidió con esto al céntimo. Por tanto, un arranque en frío cuesta unos $0.24 menos con el núcleo más pequeño.
- **El modelo leyó el archivo de tema al que pertenecía una pregunta en el 74–76 % de las ejecuciones.** Donde no lo hizo, en su mayor parte respondió correctamente igualmente a partir del núcleo o del código.
- **Las 60 preguntas del examen son tareas breves de pregunta y respuesta.** Una sesión de trabajo larga puede mostrar otra proporción.

**Lo que costó averiguarlo:**
- **El inventario:** seis agentes en paralelo, unos 796 000 tokens en total, más que nuestra estimación anterior para una ejecución completa.
- **Reevaluar la fuerza de una vez:** unos 164 000 tokens.
- **Escribir el examen:** unos 203 000 tokens.
- **Las dos ejecuciones de medición:** $0.62.
- **El examen:** unos $45, contando las ejecuciones, la calificación, una prueba de humo y un intento de repetición defectuoso que descartamos.

**El coste único del inventario y del examen es real.** Si la optimización se amortiza hay que medirlo en trabajo real, no darlo por supuesto; una semana de ese trabajo se mide en el [Ejemplo 5](#ejemplo-5-una-semana-de-trabajo-real-tras-la-división-noviembre-de-2026).

### Ejemplo 2: condensar la misma base de conocimiento (noviembre de 2026)

Dos días después de la división, la base de conocimiento había crecido hasta 115 KB. Le aplicamos la fase 2, con cuidado, como describe [el método](#el-método), en una copia aislada: una llamada al modelo por archivo, cada una devolviendo el texto nuevo y su registro de cambios.

Qué resultó:
- **44 cambios:** 16 referencias ahora nombran un archivo, 14 repeticiones pasaron a ser un puntero al archivo que contiene la regla, 9 pasajes obsoletos y 5 verbosos.
  - Uno de los pasajes obsoletos era un error real en el núcleo: aún contaba los idiomas de antes de que se añadiera uno.
- **Solo un 0.6 % más pequeño** (654 bytes de 114 KB). El núcleo no se acortó en absoluto. La ganancia es de calidad, no de tokens.
- **La revisión de la base de conocimiento lo había predicho.** Esa revisión es ahora el skill `forge-kb-check` (véase [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.es.md)). Su veredicto sobre el núcleo era «ordenarlo a mano», no «dividirlo» ni «condensarlo».
- **A 28 de los 1 162 elementos del inventario se les tocó la redacción.** Una pasada independiente encontró 27 de ellos en el texto nuevo, reformulados o fusionados. El 28.º era una frase de historia, eliminada a propósito y registrada. Ninguna regla se debilitó.
- **Omitimos el examen completo.** Por nuestra propia regla solo se ejecuta en archivos que se reducen al menos un 10 %, y ninguno lo hizo.
- **El coste:** $7.90 (el inventario de lo añadido desde la división $1.45, la condensación $5.56, la comprobación independiente $0.89).

**Lo que aprendimos:** condensar una base de conocimiento recién dividida y mantenida a mano gana poco. Esperábamos que compensara en una que hubiera crecido sin control durante mucho tiempo. En un segundo proyecto, mayor, tampoco fue así (abajo).

### Ejemplo 3: un segundo proyecto, mayor (noviembre de 2026)

Probamos los mismos pasos en una copia de un segundo proyecto, mayor. Es privado, así que aquí solo se dan números; sus archivos, inventarios e informes se quedan en el entorno aislado. Su archivo de instrucciones del núcleo había crecido hasta 50.8 KB, 3.3 veces el límite de tamaño por defecto de 15 KB. Sus archivos de tema contenían otros 1.56 MB.
- **Fase 1 sobre el núcleo** (un traslado literal a archivos de tema nuevos):
  - El mapa de la división salió de las dos ejecuciones de la revisión de la base de conocimiento, fusionadas y resueltas con una llamada al modelo. Luego un script trasladó el texto.
  - **El núcleo pasó de 50.8 KB a 15.5 KB (−69 %).** Siete archivos de tema nuevos se llevaron el resto, y una comprobación de líneas encontró las 368 líneas.
  - El veredicto de la revisión cambió de «dividirlo más» a «ordenarlo».
- **Un error por el camino.** En nuestro primer intento el núcleo quedó en 19.3 KB, porque cada fila nueva del mapa llevaba una descripción larga: 6 KB por siete filas. Una fila del mapa se paga en cada sesión, así que ahora lleva solo el título y el disparador.
- **Fase 2, con cuidado, en un archivo de tema de 25 KB: solo un 2.2 % más pequeño.**
  - 7 cambios: 3 repeticiones y 4 pasajes obsoletos. Uno de ellos era una contradicción real: una regla antigua frente a una decisión posterior, que la revisión también había señalado. La decisión posterior se quedó, y el cambio se registró.
  - De los 216 elementos de inventario del archivo, a 9 se les tocó la redacción: 7 siguen ahí, y 2 se eliminaron a propósito.
- **Una comprobación mejor.** Nuestra comprobación de líneas marcó 3 líneas como no registradas. Solo había cambiado el final de cada una, y el cambio registrado atravesaba varias líneas. Así que ahora también repetimos el registro. Dio exactamente el texto nuevo, aquí y para los 14 archivos del primer repositorio.
- **El coste:** $4.73 (el mapa de la división $1.06, la revisión $0.45, la fase 2 $3.22).

**Lo que muestran ambos proyectos:**
- la división trajo la gran ganancia: −69 % del texto siempre cargado aquí, −86 % en el primer repositorio;
- la condensación cuidadosa ganó poco en tokens en ambos (0.6 % y 2.2 %).

Las lecciones 14 a 17 de arriba vienen de estos dos proyectos.

### Ejemplo 4: pruebas de comportamiento con tareas de programación reales (noviembre de 2026)

El examen del Ejemplo 1 hacía preguntas breves. Esta prueba dio a ambas estructuras de la misma base de conocimiento tareas de programación reales: el mismo commit, el mismo prompt, Claude Opus 5.5 con effort alto, cada tarea dos veces por estructura, cada ejecución en una sesión nueva sin interfaz en su propio git worktree.

- **Las dos estructuras:**
  - **un archivo:** el núcleo con cada archivo de tema añadido literalmente; una comprobación de líneas demostró que cada línea estaba ahí;
  - **dividida:** el núcleo con su mapa, y los archivos de tema a su lado.
- **Lo que medimos:**
  - **Si funciona:** las propias comprobaciones del proyecto (aquí comprobación de tipos, validación y más de 711 pruebas; en el segundo proyecto su compilación y sus pruebas).
  - **Si siguió las reglas:** una lista de 8 a 12 reglas por tarea, escrita antes de las ejecuciones, calificada por una llamada a un modelo a ciegas que vio los diffs bajo letras aleatorias.
  - **Lo que costó,** y el mayor contexto de la ejecución.
  - **Qué archivos de tema leyó.**
- **La regla del veredicto se fijó de antemano.** La división «compensa» si rompe como mucho 0.5 reglas más por ejecución, nunca deja de cumplir una regla de forma consistente (rota en ambas ejecuciones mientras la versión de un archivo no la rompe en ninguna), funciona no peor y no cuesta más.

| | Este repositorio | El segundo proyecto |
|---|---|---|
| Núcleo, un archivo / dividido | 151 KB / 15 KB | 50.8 KB / 15.5 KB |
| Salió del núcleo | 136 KB | 35 KB |
| Preguntas breves (coste) | −44 % (el examen, Ejemplo 1) | −18 %; cada estructura dio 1 respuesta más débil de 22 |
| Tareas reales | 3 tareas × 2 estructuras × 2 ejecuciones | 2 tareas × 2 estructuras × 2 ejecuciones |
| Tareas reales, coste | **−20 %** | **+15 %** |
| Tareas reales, mayor contexto | −29 % | +9 % |
| Reglas rotas por ejecución, dividida menos un archivo | +0.17 | +0.25 |
| Incumplimientos consistentes | ninguno | ninguno |
| Funciona | las 12 ejecuciones pasaron todas las comprobaciones | todas las ejecuciones calificadas «buena» |
| **Veredicto** | **compensa** | **no compensa, solo por el coste** |

**Por qué se invirtió el coste:**
- En este repositorio una tarea leyó 4 o 5 archivos de tema, 27–46 KB, muy por debajo de los 136 KB que la división había sacado del núcleo.
- En el segundo proyecto solo habían salido 35 KB del núcleo. Una tarea de backend volvió a leer 6 o 7 archivos, de uno en uno, y necesitó de 12 a 22 turnos más. Cada turno vuelve a leer el contexto en caché: 1.35 millones de tokens en caché en lugar de 1.0 millones.
- Dos archivos de reglas pequeños, de unos 3 KB cada uno, se leyeron en las cuatro ejecuciones divididas, de backend y de frontend por igual. En la práctica toda tarea los necesita; en el núcleo habrían costado menos.
- En preguntas breves la división fue más barata en ambos proyectos, porque hay pocos turnos y cada llamada lleva el núcleo más pequeño.

**Dos disparadores fallaron, y luego se arreglaron.** En este repositorio, dos archivos de tema no se leyeron en ninguna de las dos ejecuciones de la tarea a la que pertenecían: una tarea cambió un hook existente sin añadir ninguno, la otra cambió una fila que el segundo aspecto del panel también dibuja. Ninguna causó más reglas rotas que la versión de un archivo. Ampliamos ambos disparadores para nombrar estos casos, y una repetición de ambas tareas leyó ambos archivos ($4.10).

**Errores en la medición:**
- **El calificador recortó diffs largos.** Los diffs de una tarea eran de unos 140 KB, porque las palabras de un idioma están en una sola línea larga, y nuestro calificador recortaba su entrada a 60 KB. Al principio cada ejecución de esa tarea se calificó con 5 reglas rotas, porque el diff «no mostraba» el trabajo. El ejecutor ahora empareja una línea larga cambiada con su versión antigua por clave, y muestra solo las entradas que cambiaron (unos 31 KB, nada recortado). Esa tarea se volvió a calificar.
- **Una comprobación automática fue demasiado estricta.** Esperaba un archivo de idioma cambiado. Una ejecución reutilizó una palabra existente, y el calificador a ciegas lo aceptó con razón.
- **El resultado de una ejecución de prueba quedó en la carpeta real de resultados,** así que la ronda real habría omitido esa pregunta. Las ejecuciones de prueba ahora escriben en su propia carpeta.
- **Un descuido de proceso, no una laguna de conocimiento:** en la repetición, una ejecución no lanzó la comprobación de tipos tras su última edición, y dejó un error de tipos en su propia prueba nueva. La regla que rompió está en el núcleo, en ambas estructuras.

**El coste:** unos $65 a precios de API: las tareas reales y su calificación $26.0 aquí y $19.6 en el segundo proyecto, las preguntas breves $13.7, la repetición de los disparadores $4.10, y la preparación unos $1.6.

**Qué significa para una herramienta:** dividir es seguro para la calidad, pero su ahorro hay que estimarlo antes de la división. La estimación sopesa lo que sale del núcleo frente a lo que las tareas del proyecto volverían a leer. Una parte que la mayoría de las tareas necesita se queda en el núcleo, y las partes pequeñas que se leen juntas pasan a un solo archivo.

### Ejemplo 5: una semana de trabajo real tras la división (noviembre de 2026)

La proyección del apartado [Estimar el ahorro](#estimar-el-ahorro) tuvo que suponer cuántos archivos de tema lee un contexto, y cuántos turnos añade eso. Una semana después de la división del [Ejemplo 1](#ejemplo-1-la-primera-división-este-repositorio-noviembre-de-2026), reprodujimos el trabajo real de esa semana en este repositorio a partir de sus transcripciones locales, sin llamar a un modelo. Cada iteración del modelo cuenta tal como transcurrió, con el núcleo y los archivos de tema leídos hasta entonces en su contexto. Frente a ella está el núcleo de un solo archivo, que lleva todos los archivos de tema en cada iteración, al precio que esa iteración pagó por su prompt.

| | Una semana de trabajo real (2026-11-22 a 2026-11-29) |
|---|---|
| Contextos que llevan la base de conocimiento | 125: 34 sesiones principales entre compactaciones, 82 subagentes, 9 agentes de workflow |
| Iteraciones del modelo | 5 339 |
| Su coste real, a precios de API | $603.74, y $22.78 para el advisor |
| Iteraciones que escribieron el prompt en la caché | 6.7 % (3.4 % en los dos días que reprodujo la proyección) |
| Archivos de tema leídos por una sesión principal | 2.5 de media, 1 de mediana; ninguno en la mitad de ellas |
| Archivos de tema leídos por un subagente | como mucho 1; ninguno en 34 de 91 |
| Turnos que solo leyeron archivos de tema | 29, el 0.5 % de las iteraciones, $3.20 |
| **Ahorro neto de la división** | **$122.61, el 20.3 % del coste real** (32.6 % como límite superior, con cada archivo de tema a su tamaño actual) |

- **De tres a cinco veces la proyección,** que daba un 4–6 %. La diferencia son los arranques en frío: los subagentes nuevos, y una caché caducada tras una pausa larga, escribieron el prompt entero en la caché el doble de veces que en los dos días que reprodujo la proyección. Una escritura cuesta 25–40 veces una lectura por los mismos tokens.
- **Las lecturas siguieron siendo pocas.** La mitad de las sesiones principales no leyó ningún archivo de tema, y los turnos que solo leían uno fueron el 0.5 % del trabajo. Ninguno de los dos riesgos que nombró la proyección se presentó en una semana entera.
- **La proporción se mueve con el trabajo.** Tras seis días era del 23.8 %. La larga conversación principal del último día, con varios cientos de miles de tokens de contexto, llevaba la base de conocimiento como una pequeña parte de su prompt, y catorce agentes de traducción leyeron un archivo de tema cada uno.
- **Sus límites:** los archivos de tema crecieron durante la semana, y su tamaño en cada momento se estima sobre una línea recta entre tres puntos medidos; no fue una semana típica (muchos subagentes, pruebas en vivo, traducciones); y mide el coste, no la calidad, que midió el Ejemplo 4.

### El balance del optimizador

El skill `forge-kb-optimize` (0.2.0) incorpora la lección del Ejemplo 4. Antes de proponer una división, estima el balance para una sesión del proyecto:
- **La muestra:** las 30 peticiones más recientes del proyecto, de sus transcripciones locales. El modelo dice cuáles de los archivos planificados leería cada tarea; una tarea cuyo texto no dice nada sobre su asunto se deja fuera. Sin trabajo registrado, el modelo escribe él mismo 15 tareas típicas.
- **La ganancia:** cada archivo trasladado ahorra sus tokens en cada petición de una sesión que no lo lee.
- **El coste:** una sesión que lo lee paga **4 turnos adicionales**, cada uno releyendo el contexto de la sesión; y la fila del mapa de cada archivo nuevo se carga en cada sesión.
- **Las reglas:** un archivo que leería la mitad de las tareas se queda en el núcleo; los archivos pequeños que se leen juntos pasan a ser uno.
- **El veredicto:** se propone una división a partir de un ahorro neto del 10 % de lo que el núcleo le cuesta a una sesión.

**La calibración, gratis, con las ejecuciones del Ejemplo 4.** Cada ejecución contó como una tarea de la muestra, con los archivos que realmente leyó:

| Turnos adicionales por lectura | Este repositorio | El segundo proyecto |
|---|---|---|
| 1 | +66 % | +27 % |
| 2 | +63 % | +17 % |
| 3 | +60 % | +6 % |
| **4** | **+57 %: dividir** | **−4.7 %: conservar** |
| 6 | +52 % | −26 % |

- 4 es el menor número entero que da a ambos proyectos su signo medido. Las propias ejecuciones tomaron 1.8 y 2.9 turnos adicionales por lectura.
- Con las reglas aplicadas, el segundo proyecto mantuvo en el núcleo sus dos archivos de reglas siempre leídos y no propuso ninguna división. Las tres tareas de programación de este repositorio cambiaban todas el panel, así que se leyeron tres archivos de tema en cada ejecución, y las reglas los habrían mantenido en el núcleo.
- **Importa una muestra de trabajo real.** En las propias sesiones registradas de este repositorio (24 de ellas), ningún archivo de tema fue leído por más del 21 % de las sesiones. Tres tareas que tocan todas la misma área son una mala muestra.

**La validación** (ejecuciones sin interfaz, $3.23):

| Caso | Resultado |
|---|---|
| El núcleo antiguo de un archivo de este repositorio (91 KB) | «dividirlo», +49.6 %: el núcleo 89.5 → 10.3 KB, 8 archivos nuevos; la escritura trasladó 509 de 509 líneas palabra por palabra |
| El núcleo original del segundo proyecto (50.8 KB) | «dejarlo como está», +6.2 %: las reglas que toda tarea necesita se quedaron en el núcleo; el consejo es subir el límite de tamaño |
| Una base de conocimiento pequeña y ordenada (2.9 KB) | nada que dividir; la pasada completa no encontró nada que corregir |
| La base de conocimiento dividida de este repositorio | el orden corrigió las 4 referencias obsoletas de la revisión con 2 ediciones; el registro se repitió exactamente |

Se corrigieron cuatro pequeños fallos que mostraron las ejecuciones: un script iniciado con la herramienta de shell equivocada, un subagente que intentó un comando de shell en lugar de leer, un mensaje poco claro para una lista vacía de ediciones, y una lista que mostraba los primeros 80 caracteres de una línea larga, de modo que un cambio en su mitad no se veía.

**Archivos de tema que superan su límite de tamaño (0.2.1).** En el segundo proyecto el núcleo estaba en orden tras la división, pero sus archivos de tema habían crecido hasta 1.7 MB, 14 de ellos por encima de su límite de tamaño de 25 KB, y ningún botón los tocaba. El optimizador ahora también los divide, en un solo nivel y por secciones, como una sesión había hecho antes a mano a petición del usuario. Lo que mostraron el proyecto, y su validación y su prueba en vivo sobre una copia tomada antes de esa división a mano:
- **El espacio del núcleo importa.** En la copia, el primer plan conservó cada traslado de la división a mano y fue mucho más allá: 62 archivos nuevos, cuyas frases del mapa habrían llevado el núcleo por encima de su límite de tamaño. Se escribieron cuatro de sus elementos. Desde entonces se le dice al modelo cuánto espacio tiene el núcleo, y el siguiente plan propuso 7 archivos nuevos: el núcleo creció de 19.1 a 19.6 KB, dentro de su límite de 20 KB. De 13 archivos por encima del límite, dividió 5 y dejó 8 enteros, cada uno con su motivo (una sección sin subsecciones, o ninguna sesión registrada lo leyó).
- **La división de un archivo de tema rinde poco en tokens.** Un archivo de tema se paga solo cuando una tarea lo lee. Cada una de las 5 divisiones se estimó como una pequeña pérdida, entre 8k y 128k tokens por sesión ($0.00–0.03), y se propuso solo por el límite de tamaño. Aun así, el límite de tamaño tiene su razón: la herramienta Read de Claude Code devuelve unos 25k tokens de una vez, así que un archivo mayor nunca se lee entero.
- **La revisión daba vueltas en círculo.** En el proyecto, tras la división a mano, contó 67 repeticiones: 42 eran encabezados que una división deja en su sitio a propósito, 4 las líneas de cabecera de los archivos nuevos, 1 el puntero de una sección trasladada, 19 entradas de la misma forma que el orden ya había conservado dos veces, y 1 una repetición real conservada a propósito. La revisión ahora deja fuera los encabezados y las líneas de cabecera, y un hallazgo que el orden conserva se registra y queda fuera del veredicto hasta que cambie su texto. En la copia, tras las correcciones, el veredicto se asentó con un solo orden.
- **Una ronda, no dos.** El primer plan en vivo dejó 5 archivos por encima del límite tras su división, así que la siguiente revisión pidió otro plan. Una división que deja un archivo por encima del límite ahora debe dividirlo más o decir por qué ese archivo se queda entero, y una división que la persona deja fuera se registra como entera.
- **El coste:** la validación sobre una copia, $11.21 en ejecuciones sin interfaz; la prueba en vivo, unos $5.

### Límites de este experimento

- **Un solo modelo.** El examen hizo preguntas breves; la prueba de comportamiento (Ejemplo 4) dio tareas de programación reales, pero solo 2 o 3 tareas por proyecto, cada ejecución dos veces por estructura.
- **El examen se ejecutó solo en el primer repositorio.** El segundo proyecto se comprobó con una máquina y con una pasada independiente de un modelo, y participó en la prueba de comportamiento.
- **La fase 2 se ha ejecutado** con cuidado, en la base de conocimiento dividida del primer repositorio y en un archivo de tema del segundo proyecto.
- **La estimación del ahorro es una proyección de trabajo pasado,** no una medición del trabajo hecho con la estructura nueva.
- **El calificador es en sí un modelo.**
- **El balance del optimizador está calibrado con dos proyectos** y un puñado de ejecuciones. Tras una división, la sección «Topic file reads» de la revisión mide las lecturas reales.
- **A continuación:** sesiones de trabajo reales con la estructura nueva, medidas a partir de las transcripciones locales.

### Adónde van los datos

- **Todo se ejecuta en tu máquina,** a través de tu propio Claude Code. Las llamadas al modelo son las que Claude Code hace por ti; el mod no envía nada a ningún otro sitio.
- **La estimación del ahorro** solo lee las transcripciones locales de Claude Code del proyecto, y no hace ninguna llamada a un modelo.
- **Las copias de seguridad, los inventarios, los informes, las estimaciones y los resultados del examen** se quedan en el proyecto (`AI/.kb/`).
- **El procedimiento no hace** commit ni push de nada.
- **Lo mismo vale para los skills del mod** (véase [PRIVACY.md](../PRIVACY.md)).

## Dieta de tokens

### El problema

Cada petición lleva las herramientas de la sesión, no solo la conversación: las descripciones de las herramientas integradas, una línea por cada herramienta que se puede cargar bajo demanda (la mayoría de las herramientas de los servidores MCP), las instrucciones de los servidores MCP, la lista de skills, los agentes personalizados. La caché de prompts lo abarata tras la primera petición, no lo hace gratis: se lee de la caché en cada petición, se vuelve a escribir cada vez que arranca una sesión o un agente o caduca la caché, y cada subagente lleva su propia copia. En un proyecto concreto, mucho de ello nunca se usa.

### Qué medimos primero

Las transcripciones locales de Claude Code registran, junto a la conversación, la forma de cada petición: sus bloques de sistema, su lista completa de herramientas y las listas que adjunta. Así que lo que un proyecto lleva y lo que usa se puede medir gratis, sin una petición a la API.

En el repositorio que medimos (30 sesiones interactivas a lo largo de diez días, unas 12 900 peticiones), la petición más reciente llevaba:

| Lo que lleva cada petición | Tamaño | Nunca usado en esas sesiones |
|---|---|---|
| Los esquemas de las herramientas (21) | ~24.2k tokens | 4 herramientas integradas, ~3.6k tokens |
| La lista de herramientas cargadas bajo demanda (366 nombres) | ~3.9k tokens | 15 servidores MCP enteros, unas 110 herramientas, ~1.2k tokens |
| Las instrucciones de los servidores MCP (5) | ~2.2k tokens | todas |
| La lista de skills (47) | ~6.1k tokens | 42 de ellos |
| La lista de agentes personalizados (7) | ~1.1k tokens | la mayoría |

Unos 4.8k tokens por petición se podían omitir con seguridad (las herramientas integradas sin usar y las líneas de los servidores sin usar), unos 7k con las instrucciones de los servidores. Con unas 9 000 peticiones a la semana y el precio de lectura de caché del modelo usado, son unos $9–13 a la semana, más una escritura de caché por sesión. Es un mínimo: los subagentes llevan las mismas herramientas.

Las mismas transcripciones muestran con qué frecuencia se atascó un agente: en 142 sesiones interactivas de 24 proyectos en la misma máquina, una repetición de nuestra regla de bucle dio **0.28 ventanas de «parece atascado» por cada 10 sesiones**. De las cuatro, tres fueron reales (el mismo timeout de MCP cuatro o cinco veces), una un caso dudoso. Y casi no encontró ningún hecho del entorno que valiera la pena aprender (un programa que falta, y la forma que funciona): ninguno se confirmó en tres sesiones. La muestra es el trabajo de una persona cuidadosa, sobre todo con un modelo grande; otros pueden ver más de ambas cosas.

Así que, antes de construir, fijamos cifras de decisión: el signo de bucle recibiría un sonido y una notificación solo por encima de una ventana atascada por cada 10 sesiones, y los hechos del entorno se construirían solo si se formaban en un tercio de los proyectos con cinco sesiones o más. Ninguna se cumplió: solo se construyó el contador del signo de bucle, y los hechos esperan.

### Qué hace omitir una herramienta a la caché

Lo comprobamos con ejecuciones sin interfaz en un modelo pequeño, unos $0.04 en total:

- **Un mod puede sacar una herramienta de la sesión** (su hook `tool.list`): la siguiente petición lleva 3 esquemas menos, o, para un servidor MCP, las líneas de sus herramientas en la lista bajo demanda (92 nombres en lugar de 111). Las instrucciones de los servidores se quedan: solo se pueden medir.
- **Una conversación en curso conserva las herramientas que ya declaró** hasta su próxima compactación, y su caché se mantiene. Las herramientas que solo figuraban en la lista salen de ella en el turno siguiente, con una breve nota añadida a la conversación, no una reescritura.
- **Una conversación reanudada tampoco reescribe su caché.**
- **Una línea de la lista bajo demanda cuesta 10–11 tokens** (40–45 caracteres).

Por eso las herramientas se omiten solo con una pulsación, y la página dice que el cambio se aplica desde la próxima sesión o compactación.

### Cuándo se propone una herramienta

Una herramienta se propone solo cuando, desde su último uso, pasaron sin ella al menos 10 sesiones interactivas a lo largo de al menos 14 días; una herramienta rara pero costosa de echar en falta pide el triple. La superficie de trabajo, las herramientas propias de la persona y la web nunca se proponen.

**Una lección de construirlo:** la medición conserva las 30 sesiones más recientes, y un proyecto activo llena 30 sesiones en una semana más o menos (diez días en nuestro repositorio, ocho en otro). Así que los «14 días» nunca podrían cumplirse, y nunca se habría propuesto nada. Todo el historial es demasiado grande para leerlo una y otra vez (de varios cientos de megabytes a unos gigabytes de transcripciones por proyecto). La solución mantiene en su lugar un pequeño libro de registro: cada sesión leída, por su día, y el último día de uso de cada herramienta, durante 60 días. Lo rellena la misma lectura incremental, y permite que la evidencia abarque más días que la ventana. En una instalación nueva, la primera propuesta llega cuando se han reunido dos semanas de historial.

**Lo que vimos en vivo:**

- La medición leyó 362 MB de transcripciones en unos dos segundos; la lectura siguiente, sin nada nuevo, fue instantánea.
- Una herramienta omitida desapareció de la lista de herramientas de una sesión nueva: el registro del motor decía `6 removed`, y el recuento de herramientas MCP del desglose del contexto bajó las cinco herramientas del servidor omitido.
- Un interruptor actúa al instante: con herramientas omitidas, el arranque o la recarga de un mod vuelve a pedir al motor las herramientas de la sesión; el recuento fue y volvió entre los dos números al accionar el interruptor.
- Dos comportamientos del motor dieron forma al código: el motor pide la lista de herramientas como mucho una vez por turno, así que una herramienta devuelta justo después de omitirla vuelve solo en el turno siguiente; y la propia lectura de un mod de la lista de herramientas se salta el hook del propio mod, así que la medición deja fuera lo omitido a partir de su propio registro.

### Evidencia de las reglas para la base de conocimiento

El aprendizaje de la base de conocimiento ahora puede dar a una regla sobre un comando o el entorno un detector: patrones sobre los comandos de shell y su salida para cuando la regla importa, cuando se cumplió y cuando no. El script del aprendizaje admite un detector solo donde se cumplió en al menos dos sesiones del proyecto, y la revisión cuenta cada uno en las 30 sesiones interactivas más recientes (véase [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.es.md#evidencia-de-las-reglas)).

Una validación de pago en un proyecto pequeño con una trampa ($0.76 en total, noviembre de 2026): dos sesiones con un modelo pequeño ejecutaron las pruebas con un comando que allí falla, y hallaron la forma que funciona; el aprendizaje, con un modelo grande, escribió la entrada con su evidencia y un detector, y el script lo admitió con cuatro sesiones. La primera redacción del skill hacía que el patrón «contradicha» del detector fuera el propio fallo que enseñó la regla, lo que la confirma; se corrigió la redacción, y una repetición dio un detector correcto. Cuando las sesiones no encontraron ninguna trampa, el aprendizaje no escribió nada, como dice su listón.

### Lo que no hace

No llama a ningún modelo, no cambia nada sin una pulsación, nunca toca las herramientas de una conversación en curso, no escribe ningún archivo para ellas y nunca detiene un agente. Lo que lee y guarda está en [PRIVACY.md](../PRIVACY.md#the-token-diet).

## Compactación a partir de un umbral

### El problema

Cada petición lee toda la conversación desde la caché de prompts. Por token es barato, pero se paga de nuevo en cada petición, así que una conversación larga cuesta más con cada turno. Una compactación sustituye la conversación por un resumen, y cada petición posterior lleva menos. Claude Code solo compacta por su cuenta cerca del límite de la ventana (al 93–97 % en nuestras transcripciones) o tras una hora de inactividad aproximadamente. En una ventana de 1M, una conversación puede llevar varios cientos de miles de tokens mucho antes.

Una compactación también tiene su precio: una llamada de resumen, una nueva base escrita en la caché, una espera (83 segundos de mediana) y detalles que se pierden, así que Claude puede volver a leer archivos. La pregunta era si compactar antes compensa, y a partir de qué punto.

### Qué medimos primero

Las transcripciones locales de Claude Code registran el consumo de cada petición, y cada compactación con los tokens de antes y de después. Así que la regla se podía reproducir gratis, antes de construir nada:

- **La reproducción:** cada conversación principal, petición a petición, con la regla comprobada al final de cada turno. Las compactaciones propias de Claude Code se quedan donde estaban, como reinicios reales.
- **El precio de una compactación insertada:** leer el contexto al precio de lectura de caché, un resumen del tamaño de la mediana de las compactaciones reales (25k tokens) al precio de salida, y escribir la nueva base en la caché.
- **La base**, lo que lleva una petición justo después de una compactación (sobre todo las herramientas y las instrucciones): la mediana de las bases vistas tras compactaciones reales, como mínimo la petición más pequeña de la sesión más el resumen. Es la elección prudente; contar solo lo segundo cambió el resultado en menos de un punto porcentual.
- **El ahorro:** cada petición posterior deja de pagar los tokens que la compactación quitó, al precio que realmente pagó por ellos (lectura de caché, escritura de caché o entrada), y lo mismo las llamadas al advisor, hasta su propia entrada.

**El repositorio que medimos** (60 días: 29 conversaciones principales, 6 362 peticiones, $961 a precios de API con el advisor; 26 compactaciones reales):

| Umbral | Compactaciones nuevas | Su precio | Ahorro (peticiones + advisor) | **Neto** | Parte del coste | Espera añadida |
|---|---|---|---|---|---|---|
| 20 % (+100k) | 82 | $110 | $292 + $50 | **$231** | 24.1 % | 109 min |
| 30 % | 42 | $58 | $241 + $44 | **$227** | 23.6 % | 56 min |
| 40 % | 28 | $39 | $204 + $35 | **$201** | 20.9 % | 37 min |
| **50 %** | **18** | **$25** | **$149 + $22** | **$146** | **15.2 %** | **24 min** |
| 60 % | 11 | $16 | $126 + $17 | **$127** | 13.2 % | 15 min |
| 75 % | 9 | $13 | $76 + $16 | **$79** | 8.2 % | 12 min |

**Todos los proyectos de la misma máquina** (131 conversaciones principales, 80 de ellas en una ventana de 1M, 78 778 peticiones, $11 811 a precios de API; 252 compactaciones reales, 231 de ellas propias de Claude Code), con una salvaguarda de 200k tokens:

| Umbral | Compactaciones nuevas | **Neto** | Parte del coste | Espera añadida |
|---|---|---|---|---|
| 30 % | 499 | $2 741 | 23.2 % | 665 min |
| 40 % | 347 | $2 481 | 21.0 % | 463 min |
| **50 %** | **232** | **$2 062** | **17.5 %** | **309 min** |
| 60 % | 176 | $1 762 | 14.9 % | 235 min |
| 75 % | 129 | $1 024 | 8.7 % | 172 min |

Fijamos la cifra de decisión antes de la reproducción: la función solo se construiría si un umbral entre el 30 % y el 60 % ahorraba más del 10 % del coste de las conversaciones principales. Todos lo hicieron. Por debajo del 40 % el ahorro apenas crece, mientras que las compactaciones y la espera sí; el 50 % sigue siendo el valor por defecto.

**Lo que la reproducción no ve:** los archivos que se vuelven a leer tras una compactación, los detalles perdidos y la calidad de las respuestas. Tampoco las esperas por subagentes en marcha, que solo reducen el número de compactaciones. Así que las cifras son un límite superior del dinero, y no dicen nada de la calidad. Por eso el panel salió primero con un aviso por defecto (0.2.0); desde la 0.2.1 compacta por su cuenta por defecto, y un interruptor devuelve el aviso.

### La regla

- **El umbral:** una proporción de la ventana de contexto, 50 % por defecto, del 20 % al 90 % en pasos de 5, o apagado.
- **La salvaguarda:** además, el contexto tiene que haber crecido 200k tokens sobre la última base. En la reproducción la base fue de 67–139k tokens, el 7–14 % de una ventana de 1M, pero el 35–70 % de una de 200k, así que sin la salvaguarda un umbral bajo compactaría una ventana de 200k tras cada turno. Con ella, una ventana de 200k casi nunca cumple las condiciones, y allí basta la compactación propia de Claude Code. En una ventana de 1M la salvaguarda rara vez importa por encima del 30 %.
- **Nunca por encima del 90 %:** ahí va primero la compactación propia de Claude Code.
- **Solo al final de un turno, medido:** no mientras trabaja un subagente o una ejecución de workflow (su resultado llegaría a una conversación ya resumida), no mientras una compactación espera o se ejecuta, y no en los 10 minutos siguientes a la última.
- **Por defecto, por sí solo (desde la 0.2.1):** el mod ejecuta `/compact` por sí mismo, sin sonido ni aviso emergente. Con el interruptor automático apagado, un aviso: el `▾` de la cabecera late, la página del contexto dice lo que compactar ahora ahorra por petición (los tokens por encima de la base al precio de lectura de caché), y llegan un sonido y un aviso emergente una vez por ciclo.
- **Dos perfiles:** las opciones globales, o las propias de la sesión, que rigen por defecto desde la 0.2.1. Una sesión guarda una copia de ambos al arrancar, así que un cambio hecho en otra sesión solo llega a las sesiones nuevas, y un `/resume` sigue con lo que tenía la sesión.

### Lo que mostró la prueba en vivo

Una prueba en vivo en una ventana de 1M costó unos $4.70 en total, la mayor parte para llenar el contexto:

- **Una sesión nueva** arrancó en 77.8k tokens (8 %), así que su base fue de 77.8k, y ningún aviso podía llegar por debajo de aproximadamente el 28 % (base + 200k), fuera cual fuera el umbral.
- **Llenar el contexto** leyendo tres archivos fuente grandes lo llevó a 452k tokens por $3.42. Habíamos estimado unos 220k tokens y $2–2.50: el lector de archivos numera cada línea, y el texto de los archivos de traducción es denso en tokens, así que llegó a 374k.
- **El aviso** llegó al final del turno siguiente, al 45 % con un umbral del 40 %: un aviso emergente de que compactar ahorraba unos $0.07 por petición (374k tokens por encima de la base a $0.20 el millón), el sonido, el `▾` latiendo y la línea amarilla en la página. El turno siguiente no repitió ni el aviso emergente ni el sonido.
- **La compactación por sí sola** se ejecutó al final del turno siguiente una vez activado el interruptor: de 452 567 tokens a 17 005 en 48 segundos, por unos $0.41. La siguiente petición midió la nueva base, 78.1k.

Cuatro cosas que nos enseñó, cada una corregida antes de publicar la versión:

- **El mod solo decide al final de un turno**, donde llega una medición fresca y Claude está inactivo. Activar el modo automático no hizo nada hasta que terminó la siguiente respuesta, lo que parecía un fallo. La fila `Siguiente` de la página dice ahora lo que viene una vez que el contexto ha pasado el punto (`al final del turno: compactación`, `al final del turno: aviso`, o `alcanzado` una vez que llegó el aviso), no solo dónde está el punto.
- **Entre una compactación y la siguiente petición** aún no hay base. La página decía `ninguna aún`, lo que se leía como un error; ahora dice `se mide en la próxima solicitud`.
- **El `~` del contexto** (una estimación hasta que una petición lo mide) se perdió cuando la fila del contexto pasó a la página, así que la página mostraba la estimación como una medición; ha vuelto.
- **El sonido del aviso** seguía la opción global en lugar del perfil vigente, así que el perfil propio de una sesión no podía silenciarlo; ahora sigue al perfil, como ya hacía el aviso emergente.

### Lo que no hace

No lee ningún archivo ni hace ninguna llamada de red. Sin el interruptor automático no ejecuta nada: la compactación la confirmas tú. Con él, ejecuta `/compact` como si se hubiera escrito, solo al final de un turno, y nunca mientras trabaja un agente.

## Pistas de delegación: modelo y effort para las subtareas

> **Investigación, cerrada.** No hay nada construido. Tres pasos del plan de abajo se han ejecutado: la prueba del portador ([Lo que mostró la prueba del portador](#lo-que-mostró-la-prueba-del-portador)), la escalera de modelo y effort ([Lo que mostró la escalera](#lo-que-mostró-la-escalera)) y la prueba A/B en tareas realistas ([Lo que mostró la prueba A/B](#lo-que-mostró-la-prueba-ab)). La prueba A/B no encontró ningún ahorro, así que el último paso no se ejecuta.

### La idea

Cuando una petición se puede dividir, el modelo podría entregar partes a subagentes, y dar a cada parte un modelo y un nivel de effort adecuados. Una búsqueda por archivos o por una base de datos no necesita el modelo más capaz con su effort más alto.

La pista llegaría al modelo de una de tres formas (véase abajo):
- con la petición, como una breve nota que añade el mod;
- en las instrucciones del proyecto;
- o la aplica el propio mod, según el tipo de agente.

Es lo opuesto, en versión ligera, de un modo de «todo en paralelo»:
- se aplica solo cuando dividir tiene sentido;
- usa pocos agentes;
- cada agente recibe el ajuste más barato que aún cumple bien su parte.

### Adónde va el dinero

Las cifras vienen de los registros locales de Claude Code de este repositorio, a precios de API, antes de cualquier cambio:
- **Alrededor del 80 % del coste fue la conversación principal,** y alrededor del 20 % los subagentes.
- **Más de la mitad de todo el coste fue releer el contexto de la caché de prompts.** Escribir en la caché fue alrededor de una cuarta parte. Toda la salida, razonamiento incluido, fue alrededor de una quinta parte.
- **El razonamiento de los subagentes fue alrededor del 4 % del coste.**
- **El modelo nunca eligió por sí solo un modelo ni un effort para un subagente.** Cada subagente heredó el modelo principal y el effort de la sesión.

Qué significa esto para las posibles ganancias:
- **Bajar el effort de los subagentes tiene por sí solo un techo pequeño.** Lo tiene mayor solo si también recorta turnos y lecturas, y eso aún no lo sabemos.
- **Un modelo más barato para subagentes de búsqueda e investigación tiene un techo mayor.** Los tokens de un modelo pequeño cuestan una fracción de los de uno grande.
- **Una delegación que mantenga pequeño el contexto principal apunta al mayor bloque,** pero es una hipótesis, no un hallazgo. Delegar también cuesta algo: cada subagente arranca en frío, con el prompt del sistema y las instrucciones del proyecto.

### Tres formas de llevar la pista

1. **Una línea en el archivo de instrucciones del proyecto.**
   - Las instrucciones de herramientas de Claude Code dejan que el modelo fije el effort de un subagente solo cuando el usuario, las instrucciones del proyecto o un skill lo piden, así que esta es una fuente aceptada.
   - Otras herramientas que leen `AGENTS.md` también la ven.
2. **Una breve nota que el mod adjunta a un prompt que escribió una persona.** Nunca se adjunta a los mensajes propios del motor, y permanece en la conversación, así que su propio coste también se mide.
3. **Enrutado por el propio mod, por tipo de agente, sin prompt:** por ejemplo, agentes de búsqueda en un modelo más pequeño. No depende del criterio del modelo.

Un workflow se inicia solo cuando el usuario lo pide con sus propias palabras. Una pista puede, como mucho, hacer que el modelo ofrezca uno.

### Qué mediremos

**Hipótesis:**
- Las tareas de búsqueda en un modelo más pequeño o con un effort más bajo se responden igual de correctamente, con un coste total mucho menor.
- Los tres portadores difieren en la frecuencia con que el modelo fija un modelo o un effort donde debe, y los deja donde no debe.
- Con la pista, el modelo delega las tareas aptas para dividir y no las demás, sin elevar el coste total.
- La delegación hace que el contexto principal crezca más despacio.
- La calidad no baja.

**Pasos:**
1. **Una prueba del portador** (hecha, véase abajo): ¿fija el modelo un modelo o un effort con cada portador? Este paso no necesita calificación.
   - También compara una pista en cada prompt con una pista una vez por sesión.
   - Comprueba si un permiso dado de antemano en el panel basta para iniciar un workflow.
2. **El efecto de la compactación** (descartado tras el paso 1): ¿sigue el modelo una pista tras compactar la conversación? Si no, el mod podría repetir la pista tras una compactación.
3. **Una escalera de modelo y effort** (hecha, véase abajo):
   - varios modelos y niveles de effort frente a una referencia en tareas de búsqueda;
   - el effort de la conversación principal en tareas simples.
4. **Una prueba A/B en tareas realistas** (hecha, véase abajo): aptas para dividir y no, con y sin la pista.
5. **Trabajo real** con la opción activada (descartado tras el paso 4: no hay opción).

**Reglas para cada paso:**
- Cuenta el coste total por tarea (turnos y lecturas incluidos), no solo los tokens de razonamiento.
- La corrección se califica a ciegas, y cada caso se ejecuta dos veces.
- Cada paso tiene una regla de parada, y su presupuesto se aprueba antes de ejecutarlo.
- Las pruebas se ejecutan en una copia aislada sin remoto y sin servidores MCP.

Nada se publica salvo que las mediciones muestren una ganancia sin pérdida de calidad. Si se publica, es una opción, apagada por defecto. Una vista de coste por modelo no forma parte de ello.

### Lo que mostró la prueba del portador

**Cómo se ejecutó.**
- En una copia de este repositorio sin remoto y sin servidores MCP, mediante la línea de comandos de Claude Code (`claude -p`), con el modelo mayor y su ajuste de effort alto, con herramientas de solo lectura.
- La pista era un párrafo breve: reparte las búsquedas independientes en varios archivos entre subagentes; la búsqueda y lectura simples, en el modelo pequeño con effort bajo; juzgar o cambiar código, en el modelo intermedio con effort medio; el modelo grande para el razonamiento difícil; haz tú mismo una tarea que no se divide.
- Cuatro configuraciones:
  - sin pista;
  - la pista como una línea en el archivo de instrucciones del proyecto;
  - la pista adjunta a cada prompt que escribió una persona;
  - la pista adjunta una vez por sesión.
- Dos tipos de tarea:
  - pequeñas, en sesiones de seis prompts: tres búsquedas por varios archivos, tres preguntas de un solo archivo;
  - tres tareas grandes que se dividen bien por archivo, cada una en su propia sesión, con y sin la pista, dos veces. Eran listar cada función exportada de la carpeta de código, mapear lo que cubre cada archivo de pruebas y comprobar en 21 archivos de traducción las claves que faltan.
- Un permiso dado de antemano para iniciar un workflow se probó en la tarea de traducción.
- **34 llamadas, $12.73 a precios de API.**

| Configuración | Llamadas | Llamadas que delegaron | Subagentes | Modelo y effort fijados | Coste |
|---|---|---|---|---|---|
| tareas pequeñas, las cuatro configuraciones | 20 | 0 | 0 | – | $4.00 |
| tareas grandes, sin pista | 6 | 0 | 0 | – | $3.39 |
| tareas grandes, pista en cada prompt | 6 | 2 | 9 | 9 de 9 | $3.15 |
| tarea de traducción, workflow permitido de antemano | 2 | 2 | 2 | 2 de 2 | $2.20 |

**Lo que encontramos.**
- **Cuando el modelo delegó, siempre siguió la pista.** Los 11 subagentes se iniciaron con el modelo pequeño y effort bajo, como decía la pista. En los registros anteriores, ni una de las 346 llamadas a subagentes fijó un modelo ni un effort.
- **Delegó rara vez.**
  - En las tareas pequeñas nunca lo hizo. Es una decisión razonable: unas pocas búsquedas las respondieron.
  - En las tareas grandes delegó 2 veces de 6, y no en la misma tarea: la primera ejecución dividió la lista de funciones, la segunda la comprobación de traducciones.
- **Delegar costó más aquí, no menos.** Las dos llamadas delegadas fueron un 4 % y un 22 % más caras que la misma tarea sin la pista (la media de dos ejecuciones), y más lentas.
  - Un agente de búsqueda integrado ya se ejecuta en el modelo pequeño, así que fijarlo no cambió nada.
  - Cada subagente arranca en frío, y eso costó más de lo que ahorró el contexto principal más pequeño.
- **El efecto de la pista sobre el coste quedó dentro del ruido.**
  - La primera ejecución de las tareas grandes fue un 27 % más barata con la pista, y la repetición un 17 % más cara; ambas juntas, un 7 % más barata.
  - La misma configuración varió entre un 25 y un 40 % entre dos ejecuciones.
- **Un workflow permitido de antemano nunca se inició.** El modelo inició un único subagente en su lugar. Así que el valor por defecto sigue siendo una oferta: el modelo puede sugerir un workflow, y la persona lo inicia.
- **Las respuestas coincidieron** en cada par. La corrección no se calificó en este paso.

**Qué significa.**
- Una pista sí lleva un modelo y un effort a los subagentes, lo que antes no lograba nada.
- En tareas que caben en un prompt, no bajó el coste. Un contexto principal más pequeño solo puede compensar en una sesión larga.
- Esa es la pregunta de la prueba A/B en tareas realistas (paso 4). El paso de compactación (paso 2) se descartó: con una delegación tan rara, no se podía medir una pista que se desvanece.

**Errores.**
- **El recuento del coste.** Nuestro ejecutor de pruebas contó primero el coste de cada llamada reanudada tal como se informaba. Esa cifra es el total acumulado de la sesión, así que el presupuesto parecía agotado en $4 y el ejecutor se detuvo antes de tiempo. Una configuración ejecutó solo dos de sus seis prompts pequeños. Arreglado: ahora cada llamada cuenta la diferencia.
- **Una conclusión prematura.** Leímos el 27 % de la primera ejecución como una tendencia; la repetición mostró que era ruido.

### Lo que mostró la escalera

**Cómo se ejecutó.**
- En la misma copia aislada, cada pregunta en una sesión nueva sin interfaz con herramientas de solo lectura, con un modelo y un effort dados (`--model`, `--effort`). Los modelos: Claude Haiku 5.5 (pequeño), Sonnet 5.5 (intermedio) y Opus 5.5 (grande).
- 20 preguntas de búsqueda sobre este repositorio (dónde está una función, cuánto vale un valor, qué contiene una lista), cada una con una clave de respuesta comprobada con el código.
- 10 tareas simples de la conversación principal (el valor de una función para una entrada, un resumen de un archivo, una pequeña expresión regular o función).
- Cada pregunta dos veces en cada ajuste; las respuestas calificadas a ciegas, todas las de una pregunta mezcladas.
- **360 ejecuciones y 32 calificaciones, unos $12.40.**

| Preguntas de búsqueda | Puntuación | Coste por ejecución | Tiempo |
|---|---|---|---|
| Modelo pequeño, effort bajo | 0.90 | $0.002 | 6 s |
| **Modelo pequeño, effort medio** | **0.95** | **$0.002** | 6 s |
| Modelo intermedio, effort bajo | 0.95 | $0.024 | 6 s |
| Modelo intermedio, effort medio | 0.95 | $0.015 | 6 s |
| Modelo grande, effort bajo | 1.00 | $0.051 | 8 s |
| Modelo grande, effort medio | 1.00 | $0.043 | 10 s |
| Modelo grande, effort extra alto (la referencia) | 1.00 | $0.053 | 12 s |

En las tareas simples de la conversación principal, el modelo grande puntuó 1.00 con effort bajo, medio y alto, y 0.95 con extra alto, donde cometió un error real. El medio fue el más barato, un 27 % por debajo del extra alto.

**Lo que encontramos.**
- **Nuestro listón es el ajuste más barato a menos de 0.05 de la referencia.** Para búsqueda es el modelo pequeño con effort medio: un 97 % más barato y el doble de rápido.
- **Cuando el modelo pequeño se equivocó, se equivocó con aplomo.** Ante una pregunta indirecta (dónde ejecuta el panel un comando como si se hubiera escrito), respondió dos veces que nunca lo hace. Los fallos del modelo intermedio fueron lagunas, no errores: una función ausente, un recuento erróneo. Donde un error seguro de sí mismo cuesta mucho, el modelo intermedio es la opción más segura, aún un 55–73 % más barata.
- **El effort no marcó diferencia en el modelo grande en búsqueda.** Bajo y medio fueron tan exactos como extra alto, con menos turnos y menos tiempo. Las diferencias de coste entre ellos (4–18 %) están dentro del ruido: el ajuste que se ejecuta primero paga la escritura de la caché de prompts.
- **En las tareas simples de la conversación principal, el effort extra alto no ayudó.**

**Qué significa.** Un modelo más barato para los subagentes de búsqueda, y un effort más bajo, mantuvieron la calidad en estas preguntas. Es el argumento a favor del siguiente paso, la prueba A/B en tareas realistas. Si eso también se cumple, la opción de enrutado del mod partiría de estos ajustes. Estaría apagada por defecto, como todo lo de aquí. La prueba A/B no encontró ningún ahorro: el modelo casi nunca delegó ([Lo que mostró la prueba A/B](#lo-que-mostró-la-prueba-ab)).

**Errores.**
- **Dos claves de respuesta fueron demasiado estrictas.** Penalizaron las respuestas más completas: una nombraba una segunda función que con razón interviene en la decisión, la otra también listaba un valor por defecto conservado en el código. En la primera calificación esto situó la referencia en 0.93, por debajo del modelo intermedio. Comprobamos de nuevo ambas claves con el código, las corregimos (se conservan las antiguas) y recalificamos esas dos preguntas por unos $0.20. Una clave no debe descartar otra respuesta correcta; el «incorrecta si» debe nombrar solo un error real.

**Límites.** Un repositorio pequeño, preguntas breves, dos ejecuciones por ajuste. El coste de iniciar un subagente no está en estas cifras; lo midió la prueba del portador.

### Lo que mostró la prueba A/B

**Cómo se ejecutó.**
- Cada sesión en una copia nueva de este repositorio con su base de conocimiento, sin remoto y sin servidores MCP, mediante `claude -p`, con el modelo grande y effort extra alto: el ajuste que este trabajo pretende abaratar. Las herramientas: lectura, escritura, la shell para las pruebas, y subagentes; sin workflows.
- Tres variantes:
  - **sin pista y sin enrutado** (la referencia);
  - **la pista en cada prompt que escribió una persona,** con los ajustes de la escalera: búsqueda y lectura en el modelo pequeño con effort medio; juzgar o leer código, donde un error seguro de sí mismo cuesta mucho, en el modelo intermedio con effort medio; una tarea que no se divide, hecha en la conversación principal;
  - **enrutado por el mod, sin pista:** si el modelo inicia un subagente por su cuenta, un mod de prueba fija su modelo y su effort según su tipo (agentes de búsqueda: el modelo pequeño, agentes de propósito general: el modelo intermedio, ambos con effort medio); los demás agentes heredan.
- 10 tareas, cada una una sesión de dos o tres prompts, inspiradas en las peticiones reales de este repositorio:
  - 5 que se dividen bien, revisiones a lo largo del código: dónde ejecuta el mod un comando o un proceso y qué pasa cuando uno falla; las reglas de los 24 idiomas; qué escriben las herramientas de la base de conocimiento; qué cubren las pruebas; los colores y la animación. Sus respuestas se calificaron a ciegas con claves de respuesta.
  - 5 que cambian una sola cosa: mover una sección del README, cambiar una etiqueta en inglés, el intervalo del ticker, añadir una prueba, cambiar una etiqueta en húngaro. Tras cada sesión, un script comprobó el cambio, la comprobación de tipos y todas las pruebas.
- Cada tarea dos veces en cada variante: **60 sesiones.** Las variantes se turnaron, así que la caché de prompts no favoreció a ninguna. Las seis respuestas a una pregunta se calificaron juntas, mezcladas y etiquetadas con letras: 17 preguntas tenían clave.
- **$44.88 por las sesiones y unos $2.67 por la calificación, unos $47.60 en total,** bajo un tope estricto de $80.

| Variante | Coste | Por sesión | Frente a la referencia | Tareas más baratas | Puntuación | Subagentes | Pico del contexto principal |
|---|---|---|---|---|---|---|---|
| Sin pista, sin enrutado | $14.54 | $0.73 | – | – | 0.98 | 0 | 58k |
| Pista en cada prompt | $15.14 | $0.76 | 4 % más caro | 5 de 10 | 0.97 | 1 | 59k |
| Enrutado por el mod | $15.20 | $0.76 | 5 % más caro | 4 de 10 | 0.97 | 0 | 59k |

La puntuación cuenta juntas las calificaciones a ciegas y las comprobaciones automáticas; 1.00 significa todo correcto.

**Lo que encontramos.**
- **El modelo delegó una vez en 60 sesiones.** Con la pista, en el tercer prompt de la revisión de colores y animación, inició un subagente en el modelo intermedio con effort medio, como decía la pista, por $0.18. Sin la pista nunca delegó, así que el enrutado no tuvo nada que enrutar.
- **Ninguna variante fue más barata.** Ambas costaron un 4–5 % más que la referencia, y cada una fue más barata solo en 4 o 5 de las 10 tareas. Tarea a tarea, la diferencia fue de un 23 % más barata a un 33 % más cara, en ambos sentidos en ambas variantes. Es la dispersión entre dos ejecuciones que vio la prueba del portador (25–40 %), no un efecto de la variante.
- **La calidad se mantuvo.** Todas las comprobaciones automáticas pasaron en las 60 sesiones. Las calificaciones a ciegas difirieron en una o dos respuestas incompletas entre las variantes, lo que queda dentro de la propia inconsistencia del calificador (véase Errores).
- **El contexto principal se mantuvo pequeño,** 58–59k tokens en su pico en todas las variantes. No se pudo ver si delegar mantiene más pequeño el contexto de una sesión larga: no hubo ni un contexto grande ni delegación.

**Qué significa.**
- Según nuestra regla de parada (al menos un 10 % más barato en total y en al menos 6 de las 10 tareas, la puntuación como mucho 0.05 más baja, ninguna comprobación automática rota), ni la pista ni el enrutado ganan. **No se construye nada,** y el paso 5, trabajo real con la opción activada, no se ejecuta: no hay ninguna opción que activar.
- En este tipo de trabajo, el modelo grande eligió hacer el trabajo en su propio contexto, y las respuestas muestran que acertó. Un ahorro mediante la delegación necesita delegación, y una pista breve no la provocó.
- El hallazgo de la escalera sigue en pie para quien delega a propósito: los subagentes de búsqueda en el modelo pequeño con effort medio respondieron casi igual de bien por una fracción del coste.

**Errores.**
- **El formato del calificador.** Cuatro de las 17 llamadas de calificación no dieron una calificación utilizable: el calificador respondió en texto plano en lugar de la estructura pedida, y etiquetó las respuestas «Answer A» en lugar de «A». Nuestro ejecutor no leyó ninguna de las dos formas, así que el primer informe se basó en 13 preguntas. El ejecutor ahora acepta ambas, y recalificamos las cuatro; las llamadas desperdiciadas costaron alrededor de $1.
- **La consistencia del calificador.** Dos respuestas a la misma pregunta, una de la referencia y otra con la pista, cometieron el mismo desliz: dijeron que nada escribe en `.gitignore`, cuando la configuración inicial le añade una línea. La calificación final marcó una como incompleta y aprobó la otra; un intento anterior que descartamos había suspendido una de ellas. Una diferencia de una o dos respuestas entre las variantes queda dentro de este ruido.
- **El reparto entre la conversación principal y los subagentes.** Una ejecución de prueba mostró que un subagente que trabaja en primer plano no siempre escribe sus propios mensajes en el registro de la sesión, así que el registro por sí solo puede contar de menos a los subagentes. El total era correcto. El ejecutor ahora también guarda el coste por modelo que Claude Code informa al final.

**Límites.** Un solo repositorio, diez tareas, dos ejecuciones cada una, un solo modelo con un solo effort. Las sesiones de dos o tres prompts no son largas; una sesión larga, o tareas mayores, pueden delegar más a menudo (en la prueba del portador, las tareas grandes delegaron 2 veces de 6). La pista acompañó cada prompt; no se probó una pista una vez por sesión, ya que esta ya apenas produjo delegación.

