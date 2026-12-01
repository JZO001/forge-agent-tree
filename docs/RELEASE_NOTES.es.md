# Notas de la versión

## 0.2.1 (2026-11-30)

Los valores predeterminados de la página del contexto, dos cambios en la dieta de tokens y los archivos de tema grandes de la base de conocimiento.

- **El optimizador divide los archivos de tema grandes:** `► plan` ahora también toma cada archivo de tema que supera su límite de tamaño y lo divide por secciones, palabra por palabra, en archivos del mismo nivel; el mapa del núcleo nombra cada archivo nuevo en la fila de su archivo padre. Un archivo que no se puede dividir, un archivo que una división dejaría por encima del límite y una división que dejas fuera se quedan enteros, y no se vuelven a proponer hasta que crezcan una décima parte. `plan` con la ruta de un archivo lo vuelve a planificar (véase [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.es.md)).
- **La revisión se asienta tras un orden:** los encabezados y la línea de cabecera de un archivo dividido ya no cuentan como repeticiones, y un hallazgo que el orden conserva a propósito se registra y queda fuera del veredicto hasta que cambie su texto.
- **La página de la base de conocimiento dice lo que hace:** las líneas del optimizador nombran la división de los archivos de tema, y que la pasada completa solo retoca la redacción; `► plan` late cuando un archivo de tema supera su límite; una contradicción aparece bajo la última revisión como decisión tuya y, donde es la línea de aprendizaje de la política, la página nombra la fila `Aprendizaje` que la zanja. Mientras corre el turno de Claude, nada late en la página.
- **Un núcleo sin la regla de aprendizaje ya no bloquea la página:** el inicio guiado termina en cuanto hay un núcleo con una política. Una línea azul dice que Claude entonces aprende solo si se le pide. Tras un `write` que no escribió nada, `► escribir` vuelve solo una vez.

- **Compactación por sí sola por defecto:** en el umbral, el mod ahora ejecuta `/compact` por sí mismo al final de un turno (`Por sí solo` está activo en la página del contexto). Apágalo para recibir el aviso en su lugar. Una compactación cuesta una llamada de resumen, y se pierden detalles.
- **Los ajustes de esta sesión rigen por defecto:** una sesión nueva empieza con `Esta sesión` elegida en la página del contexto, así que un cambio hecho allí se queda en esa sesión. Para cambiar los ajustes también para las sesiones nuevas, elige primero `Global`, o fíjalos en `/config`.
- **La ayuda de la página del contexto** lo dice.
- **La dieta de tokens se ciñe a la carpeta del proyecto:** cuando cambiaba una opción mientras Claude trabajaba en una subcarpeta del proyecto, el mod tomaba esa subcarpeta por el proyecto. La página `Dieta de tokens` no medía entonces ninguna sesión ni mostraba nada omitido, y las herramientas omitidas volvían a la sesión hasta que se iniciaba de nuevo. Ahora el mod se ciñe a la carpeta en la que empezó la sesión.
- **La dieta de tokens, todo de una vez:** en la página `Dieta de tokens`, `► omitir todas` junto al nombre de un grupo omite todas las propuestas de ese grupo, y `↺ devolver todas` junto a `Omitido` las devuelve todas.
- **Vídeos:** cuatro vídeos cortos, narrados en inglés, muestran el árbol de agentes, la base de conocimiento, la página del contexto y la dieta de tokens. El README y las tres guías los enlazan.

## 0.2.0 (2026-11-30)

Los skills de la base de conocimiento, la página de optimizaciones, la dieta de tokens y la compactación desde el panel.

- **Skills de la base de conocimiento:** `/forge-kb-init`, `/forge-kb-check`, `/forge-kb-learn` y `/forge-kb-optimize` crean, revisan, hacen crecer y dividen los archivos de instrucciones que Claude Code carga en cada sesión (véase [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.es.md)).
- **La página de optimizaciones** (`t`): una fila por técnica, la base de conocimiento, el contexto y la dieta de tokens, cada una con su propia página.
- **La página de la base de conocimiento:** lo que carga cada sesión, el veredicto de la última revisión, un botón por skill, un inicio guiado para una base de conocimiento nueva, los límites de tamaño propios de cada proyecto y opciones para revisar o aprender por su cuenta (desactivadas por defecto, porque gastan tokens).
- **La dieta de tokens:** mide lo que lleva cada petición sin que el proyecto lo use, y omite las herramientas y los servidores MCP sin usar con una pulsación (`► omitir`, `↺ devolver`). Un agente que choca una y otra vez con el mismo error recibe un `↻` amarillo y la cuenta (véase [TOKEN_DIET.md](TOKEN_DIET.es.md)).
- **Evidencia de las reglas:** el aprendizaje escribe un pequeño detector por cada regla que añade, y la revisión informa de las reglas que las sesiones recientes contradicen.
- **Compactación desde el panel:** el `▾` antes de la proporción de contexto abre una confirmación, `► compactar ahora`.
- **Compactación según un umbral:** la página del contexto muestra cuándo compensa compactar. Por defecto el panel da un aviso (el `▾` pulsa, suena un sonido y sale un aviso una vez); con un interruptor activado, el mod compacta por sí solo al final de un turno. Los ajustes pueden ser globales o propios de esta sesión.
- **Cada página tiene su propia ayuda,** y toda ayuda o página más alta que el panel se pagina con `j` y `k`.
- **Los colores de las páginas:** lo que se puede pulsar es cian con su signo; un resultado toma el color de lo que significa.
- **La luz en movimiento de las barras** es un tono muy claro del color de la propia barra, más fácil de ver.
- **Una compactación se detecta sin enganchar `session.compact`,** así que el hook de otro plugin sobre ese evento ya no provoca un aviso en cada compactación.
- **Las guías** pasaron a `docs/` y están traducidas a los 24 idiomas del panel, el README también, con una línea de idiomas arriba; la ayuda de una página enlaza su guía en el idioma del panel.

## 0.1.1 (2026-11-23)

Correcciones tras una prueba en vivo de la primera versión, y un idioma nuevo.

- **Los cambios de tema llegan al HUD al instante.** El aspecto (tema, movimiento reducido) se lee cada segundo, así que `/theme` recolorea el Forge HUD en un segundo en lugar de hasta 10.
- **La línea sobre el prompt** (con el panel cerrado) se reescribe tras la línea de token-weather: la palabra del clima, la proporción de contexto, el sparkline y el cambio del último turno, con la barra de contexto en lugar de las franjas de token-weather. Cuando la línea propia de token-weather está en pantalla, la nuestra se aparta; la parte de los agentes solo se muestra mientras algo trabaja o espera.
- **Paginar con el teclado mantiene el anillo de foco en los botones de paginación.** Pulsar `▼` repetidamente sigue paginando, `+ n más` cae sobre `▼`, y el anillo ya no salta al `✎` de una fila ni a la fila de teclas.
- **Una opción nueva, Intervalo de notificaciones** (página de notificaciones y `/config`): el tiempo entre dos notificaciones del mismo tipo, `0`, `5`, `10` (predeterminado), `20`, `30` o `60` s. Era fijo, de 30 s, y retenía demasiado tiempo un segundo «Turno completo». La retención del host sigue al intervalo.
- **El final del turno principal notifica y suena solo si el turno lo iniciaste tú.** Pulsar Esc, o el despertar causado por una tarea en segundo plano o un prompt programado, termina un turno en silencio.
- **El trabajo que continúa a través de `/clear` o `/resume` ya no se pierde.** Las ejecuciones de workflow en curso (enteras, con sus agentes terminados) y los agentes en curso pasan al árbol nuevo.
- **Un agente que espera tu permiso ahora aparece como en espera.** La lista del motor da a ese agente por en curso durante todo el diálogo, así que la fila conservaba el spinner. Ahora la fila muestra el `‖` amarillo y parpadeante aproximadamente un segundo después de que se abra el diálogo, con la entrada del registro, el sonar y la notificación «Agente en espera», y vuelve a trabajar cuando respondes. En modo automático las decisiones del clasificador no muestran espera.
- **El croata** (`hr`) se une a los idiomas: 24 en total.
- Notas de la versión (este archivo) y la línea de versión de la ayuda.

## 0.1.0 (2026-11-20)

Primera versión.

- El panel lateral **Agent Tree // Forge**: los agentes de la sesión como un árbol en vivo, con la cabecera (modelo, effort, contexto, límites, advisor, equipo), el registro y la fila de teclas.
- Paneles de selección para el modelo principal, el effort y el advisor, para los subagentes nuevos y para un subagente en curso; mensajes a un subagente.
- Ejecuciones de workflow como una fila cada una, plegadas o abiertas; el árbol entero de una página en una página.
- El aspecto Forge HUD con su movimiento, y sonidos sci-fi.
- Notificaciones (el canal propio de la persona, una notificación de Windows donde Claude Code no tiene ninguno), cada evento con su propio interruptor.
- 23 idiomas, temas claro y oscuro, un interruptor de movimiento reducido.
- Una comprobación diaria opcional de una versión más reciente, que se apaga con la opción Actualización automática.
