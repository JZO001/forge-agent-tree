# Notas de la versión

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
