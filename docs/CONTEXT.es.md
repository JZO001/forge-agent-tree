# Contexto

> **Novedad de la 0.2.0.** La página del contexto en el panel: el contexto de la conversación de un vistazo, una compactación con una pulsación, y, cuando el contexto ha crecido hasta donde compactar compensa, la propia compactación, o, con un interruptor, solo un aviso. Lee lo que Claude Code informa sobre la sesión. Desde la 0.2.1 su modo automático está activo por defecto: ejecuta `/compact`, una llamada de resumen que cuesta tokens. Apagado, la página no ejecuta nada que cueste tokens salvo que confirmes una compactación.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="560" alt="Vídeo: la página del contexto, 1 minuto 4 segundos"></a><br>Un vídeo de 1:04, narrado en inglés.</p>

Cada petición que envía Claude Code lleva toda la conversación. La caché de prompts abarata cada token, pero la conversación se vuelve a leer en cada petición, así que una larga cuesta más con cada turno. Una compactación sustituye la conversación por un resumen, y cada petición posterior lleva menos. Claude Code solo compacta por su cuenta cerca del límite de la ventana de contexto, o tras una hora de inactividad aproximadamente. En una ventana de 1M eso deja un largo tramo en el que cada petición paga por varios cientos de miles de tokens.

La página del contexto muestra dónde está la conversación, y dice cuándo una compactación ahorraría más de lo que cuesta. Cómo le pusimos precio con transcripciones reales está en [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.es.md#compactación-a-partir-de-un-umbral).

## Contenido

- [Qué hace una compactación](#qué-hace-una-compactación)
- [Primeros pasos](#primeros-pasos)
- [Cómo funciona](#cómo-funciona)
  - [El umbral y la base](#el-umbral-y-la-base)
  - [Cuándo espera](#cuándo-espera)
  - [El aviso](#el-aviso)
  - [Por sí solo](#por-sí-solo)
- [Los ajustes](#los-ajustes)
  - [Global o esta sesión](#global-o-esta-sesión)
- [Qué ganas, y cuándo](#qué-ganas-y-cuándo)
- [La página del panel](#la-página-del-panel)
- [Riesgos](#riesgos)
- [Lo que no hace](#lo-que-no-hace)
- [Coste y datos](#coste-y-datos)

## Qué hace una compactación

- **Cada petición lee toda la conversación** desde la caché de prompts. En Claude Opus 5.5 una lectura de caché cuesta $0.20 el millón de tokens, así que una conversación de 450k tokens cuesta unos $0.09 por petición solo en leerse, antes de cualquier trabajo.
- **`/compact` envía la conversación al modelo una vez y pide un resumen.** La conversación sigue a partir del resumen. En nuestra prueba en vivo, 452 567 tokens se quedaron en 17 005 en 48 segundos, por unos $0.41.
- **Lo que lleva una petición justo después es la base:** las herramientas, las instrucciones y el resumen. En nuestras transcripciones fue de 67–139k tokens.
- **Una compactación tiene su precio:** la llamada de resumen, la nueva base escrita en la caché, una espera (83 segundos de mediana en nuestras transcripciones) y detalles que se pierden, así que Claude puede volver a leer archivos.
- **Claude Code compacta por su cuenta** cerca del límite de la ventana (al 93–97 % en nuestras transcripciones), y tras una hora de inactividad aproximadamente, justo antes de que caduque la caché.

## Primeros pasos

Pulsa `t` en el panel, luego `Contexto`. No hay nada que configurar: por defecto el panel compacta por sí solo al 50 %, con los ajustes propios de esta sesión.

1. La primera fila de la página, `Contexto`, muestra la proporción y los tokens. Púlsala para compactar ahora: un panel te pide confirmar (`► compactar ahora`).
2. En el umbral el panel ejecuta `/compact` al final del turno; el registro lo anota.
3. Para decidir tú, apaga `Por sí solo`: en su lugar llega un aviso (un aviso emergente, una campanada descendente, el `▾` de la cabecera latiendo), y abres la página y decides.

El `▾` delante de la proporción del contexto en la cabecera abre la misma confirmación desde el árbol.

## Cómo funciona

### El umbral y la base

Al final de cada turno principal, el panel lee el contexto que Claude Code midió para ese turno, y lo compara con un punto:

- **El punto** es el mayor de dos: la proporción del umbral sobre la ventana (50 % por defecto), y la última base más 200k tokens.
- **Nunca por encima del 90 %:** ahí va primero la compactación propia de Claude Code, así que el panel se la deja.

Tres ejemplos, con una base de 78k tokens:

| Ventana | Umbral | El punto |
|---|---|---|
| 1M | 50 % | 500k tokens (el umbral) |
| 1M | 20 % | 278k tokens (la base + 200k) |
| 200k | cualquiera | ninguno: la base + 200k queda por encima del 90 %, así que basta la compactación propia de Claude Code |

**La base** es la primera petición medida tras una compactación. Hasta que se ve una compactación, es la primera medición de la sesión, como mucho 100k tokens (una sesión reanudada o recargada mide primero toda la conversación). Entre una compactación y la siguiente petición aún no hay ninguna: la página dice `se mide en la próxima solicitud`.

### Cuándo espera

El panel solo decide al final de un turno, y solo cuando se cumple todo esto:

- el contexto está medido, no es la estimación con `~` que da Claude Code antes de una respuesta;
- ningún subagente ni ejecución de workflow está trabajando: su resultado llegaría a una conversación ya resumida;
- ninguna compactación espera ni se ejecuta;
- la última compactación fue hace al menos 10 minutos.

Así que activar `Por sí solo` no pone nada en marcha por sí mismo: decide el final de la siguiente respuesta. Una vez que el contexto ha pasado el punto, la fila `Siguiente` de la página dice lo que viene: `al final del turno: compactación`, `al final del turno: aviso`, o `alcanzado` cuando el aviso ya ha llegado.

### El aviso

Con `Por sí solo` apagado, una vez por ciclo, es decir, hasta la siguiente compactación, el panel dice que compactar compensa:

- **un aviso emergente:** `Contexto 52%: compactar ahora ahorra ~$0.08 por solicitud · ▾ en la cabecera`;
- **una campanada descendente** (`Compactación` en la página de sonidos);
- **el `▾` de la cabecera** delante de la proporción del contexto late, hasta una compactación;
- **la página del contexto** muestra en amarillo la proporción de la fila `Contexto` con `▲`, y debajo `▲ compensa compactar: ~$0.08 menos por solicitud`; la fila `Contexto` de la página de optimizaciones, y `t` en la fila de teclas, muestran también un `▲`.

El ahorro son los tokens por encima de la base al precio de lectura de caché del modelo. Es una estimación, antes de lo que pierde la compactación.

### Por sí solo

Con `Por sí solo` activo (lo predeterminado), en el punto el panel ejecuta `/compact` por sí mismo al final del turno, como si lo hubieras escrito tú. No llegan ni aviso emergente ni sonido; el registro lo anota (`compactado (auto · 45%)`). Si el comando no se ejecuta, un aviso emergente dice por qué.

## Los ajustes

En la página del contexto, bajo su estado:

| Ajuste | Por defecto | |
|---|---|---|
| `Umbral` | 50 % | La proporción de la ventana a partir de la cual compactar compensa: del 20 % al 90 % en pasos de 5, o apagado. |
| `Por sí solo` | activo | En el punto el panel ejecuta `/compact` por sí mismo al final del turno, en lugar del aviso. Cuesta una llamada de resumen. |
| `Sonido` | activo | La campanada del aviso, una vez por ciclo. La página de sonidos también lo activa y desactiva (`Compactación`). |
| `Aviso emergente` | activo | El aviso emergente que acompaña al aviso, una vez por ciclo. |

Con el umbral apagado, los otros tres esperan: aparecen atenuados y conservan sus valores. Con `Por sí solo` activo, el sonido y el aviso emergente esperan. En `/config` las opciones son `compactAt`, `compactAuto`, `soundCompact` y `compactToast`.

### Global o esta sesión

La fila de encima, `Ajustes  ○ Global  ● Esta sesión`, elige qué ajustes rigen en esta sesión:

- **Global:** las opciones de arriba, las mismas en todas las sesiones, tal como las guarda `/config`. Un cambio aquí va a `/config`.
- **Esta sesión:** los propios de la sesión, aparte de `/config`. Rigen por defecto (desde la 0.2.1), así que un cambio aquí se queda en esta sesión.
- **Una sesión empieza con ambos iguales**, tomados de las opciones globales tal como están en ese momento, con los suyos propios rigiendo, y los guarda en su registro: un `/resume` sigue con ellos. Un cambio hecho en otra sesión llega a las sesiones nuevas solo donde fue a los globales.

## Qué ganas, y cuándo

Una reproducción de nuestras propias transcripciones locales le puso precio a la regla antes de construirla (el método y las tablas están en [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.es.md#compactación-a-partir-de-un-umbral)):

- **Al 50 %** ahorró el 15.2 % del coste de las conversaciones principales en el repositorio que medimos, añadiendo 18 compactaciones y 24 minutos de espera en 60 días; en todos los proyectos de la misma máquina, el 17.5 %.
- **Al 40 %** ahorró unos cinco puntos porcentuales más, pero con la mitad más de compactaciones y de espera (28 compactaciones en lugar de 18). Por debajo del 40 % el ahorro apenas crece.
- **Una compactación se amortiza rápido en una conversación larga.** En nuestra prueba en vivo, una petición a 452k tokens costaba unos $0.09 de lectura, y una a la nueva base de 78k unos $0.016. La compactación, unos $0.41, se amortizó tras unas seis peticiones.

Compensa sobre todo en conversaciones largas en una ventana de 1M que siguen tras la compactación. Compensa poco o nada en una conversación corta, en una sesión a punto de terminar, o en una ventana de 200k, donde la salvaguarda la mantiene apagada. Y puede costar más de lo que ahorra cuando el trabajo necesita los detalles recién comentados: un hilo largo de depuración, una edición a medias en muchos archivos.

Las cifras de la reproducción son un límite superior del dinero: no ve los archivos que se vuelven a leer tras una compactación, los detalles perdidos ni la calidad de las respuestas. Donde eso importa más, apaga `Por sí solo`: el panel entonces solo da un aviso.

## La página del panel

Pulsa `t`, luego `Contexto`. La página, de arriba abajo:

| Fila | Qué muestra |
|---|---|
| `Contexto` | La proporción y los tokens sobre la ventana (`~` mientras es una estimación), `▲` y la proporción en amarillo desde el 75 % o con el aviso. Púlsala para compactar, tras una confirmación. Mientras una compactación espera o se ejecuta: `‖ en cola`, luego `compactando`. |
| `▲ compensa compactar` | Con el aviso: lo que compactar ahora ahorra por petición. |
| `Base` | Lo que llevaba una petición justo después de la última compactación, o `se mide en la próxima solicitud`. |
| `Siguiente` | Dónde está el punto (`desde ~500.0k`); una vez que el contexto lo ha pasado, lo que viene al final del turno; `la de Claude Code, cerca del límite` donde el punto queda por encima del 90 %. |
| `Última compactación` | Hace cuánto, la iniciara quien la iniciara. |
| `Ajustes` | Qué ajustes rigen: `Global` o `Esta sesión`. |
| `Umbral`, `Por sí solo`, `Sonido`, `Aviso emergente` | Los ajustes vigentes, cada uno con una línea sobre él. |

`h` abre la ayuda de la página, que explica cada fila; `t` vuelve a la página de optimizaciones.

## Riesgos

- **Una compactación quita detalles.** El modelo puede volver a leer archivos, volver a preguntar, y a veces equivocarse. El panel compacta por sí solo por defecto, y su ayuda dice lo que eso cuesta; donde el trabajo necesita los detalles, apaga `Por sí solo` para recibir un aviso en su lugar.
- **La espera.** Una compactación tarda unos 80 segundos. Empieza al final de un turno, y un mensaje que escribas mientras tanto espera en la cola.
- **El aviso podría resultar pesado** si llegara a menudo. La salvaguarda sobre la base y el intervalo de 10 minutos lo espacian, y llega una vez por ciclo.
- **Claude Code puede cambiar su propia compactación.** El techo del 90 % y la medición de la base no dependen de cómo compacte.

## Lo que no hace

- **Varios niveles fijos.** La salvaguarda sobre la última base los sustituye, en cualquier ventana.
- **Compactar subagentes.** Solo la conversación principal.
- **Compactar durante un turno.** Solo al final de un turno.
- **Cambiar los ajustes o las variables de entorno de Claude Code.** Sus propias opciones son del mod, en `/config`.
- **Compactar en inactividad.** Claude Code lo hace por sí mismo, tras una hora aproximadamente.

## Coste y datos

- **La página no cuesta nada.** Lee el consumo que Claude Code informa para la sesión; ninguna llamada al modelo, ninguna llamada de red.
- **Una compactación cuesta una llamada de resumen**, ejecutada en tu sesión como si se hubiera escrito: unos $0.41 a 452k tokens en Claude Opus 5.5 en nuestra prueba en vivo (a precios de API).
- **Lo que guarda:** las opciones globales en los ajustes de usuario de Claude Code (`/config`), y los dos juegos de ajustes de esta sesión en el registro de la sesión, en el almacén propio del mod. Ningún texto de la conversación.
