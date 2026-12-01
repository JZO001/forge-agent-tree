# Agent Tree // Forge

**Ve todo. Controla cada agente. Gasta menos tokens.**

[![Claude Code 2.1.328+](https://img.shields.io/badge/Claude_Code-2.1.328%2B-D97757?style=flat&logo=claude&logoColor=white)](https://claude.com/claude-code)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Windows](https://img.shields.io/badge/OS-Windows-0078D4?style=flat)](#instalación)
[![macOS](https://img.shields.io/badge/OS-macOS-555555?style=flat&logo=apple&logoColor=white)](#instalación)
[![Linux](https://img.shields.io/badge/OS-Linux-FCC624?style=flat&logo=linux&logoColor=black)](#instalación)

[![License](https://img.shields.io/github/license/JZO001/forge-agent-tree?style=flat)](https://github.com/JZO001/forge-agent-tree)
[![GitHub stars](https://img.shields.io/github/stars/JZO001/forge-agent-tree?style=flat&logo=github)](https://github.com/JZO001/forge-agent-tree/stargazers)

[![Agent monitoring](https://img.shields.io/badge/Agents-Real--time_monitoring-555555?style=flat)](#míralo-en-acción)
[![Usage tracking](https://img.shields.io/badge/Usage-Context%2C_limits_%26_cost-555555?style=flat)](#uso)
[![Interactive controls](https://img.shields.io/badge/Agents-Interactive_controls-555555?style=flat)](#cómo-se-comporta)
[![Workflows](https://img.shields.io/badge/Workflows-Live_visualization-555555?style=flat)](#míralo-en-acción)
[![Languages](https://img.shields.io/badge/Languages-24-555555?style=flat)](#uso)
[![Knowledge base](https://img.shields.io/badge/Knowledge_base-Init%2C_check%2C_learn-555555?style=flat)](#base-de-conocimiento)
[![Token Diet](https://img.shields.io/badge/Token_Diet-Unused_tools-555555?style=flat)](#dieta-de-tokens)

[English](../README.md), [Magyar](README.hu.md), [Čeština](README.cs.md), [Dansk](README.da.md), [Deutsch](README.de.md), [Español](README.es.md), [Français](README.fr.md), [Hrvatski](README.hr.md), [Italiano](README.it.md), [Nederlands](README.nl.md), [Norsk](README.no.md), [Polski](README.pl.md), [Português](README.pt.md), [Română](README.ro.md), [Slovenčina](README.sk.md), [Slovenščina](README.sl.md), [Srpski](README.sr.md), [Suomi](README.fi.md), [Svenska](README.sv.md), [Türkçe](README.tr.md), [Ελληνικά](README.el.md), [日本語](README.ja.md), [한국어](README.ko.md), [中文](README.zh.md)

*Tu centro de control para Claude Code.*

Observabilidad en tiempo real · Gestión interactiva de agentes · Integración nativa con el terminal

**Agent Tree // Forge** es un mod (un plugin) para [Claude Code](https://claude.com/claude-code) que añade un panel lateral en vivo a su terminal. El panel muestra todo lo que ejecuta la sesión actual como un solo árbol: la conversación principal, cada subagente y cada ejecución de workflow, y las llamadas del advisor. Cada uno viene con su modelo, effort, estado, herramienta actual y uso de contexto, bajo una cabecera con el contexto de la sesión, los límites de uso y el coste.

**Para qué sirve**

**Mira adónde se van tus tokens. Luego, gasta menos.**

En una sesión larga de Claude Code, cada petición vuelve a pagar todo lo que lleva: las instrucciones del proyecto, la lista de herramientas y toda la conversación. Agent Tree // Forge muestra adónde va el dinero, y recorta lo que no hace falta.

| Función | Lo que nos ahorró | Su precio |
|---|---|---|
| [Base de conocimiento](#base-de-conocimiento): un núcleo pequeño; el resto lo lee solo la tarea que lo necesita | **20% del coste** en una semana de trabajo real ($123 de $604) | las ejecuciones de los skills, cuando las inicias |
| [Compactación a partir de un umbral](#compactación-a-partir-de-un-umbral): en una ventana de 1M, la compactación llega sola al 50% | **15–18% del coste de las conversaciones principales** en una reproducción de transcripciones reales (un límite superior) | una llamada de resumen (para nosotros unos $0.41, de 452k tokens a 17k) |
| [Dieta de tokens](#dieta-de-tokens): con una pulsación, omite lo que el proyecto nunca usa | **unos 4.8k tokens menos en cada petición**, para nosotros unos $9 a la semana | nada: no llama a ningún modelo |

Las tres recortan partes distintas de una petición (las instrucciones, la conversación, la lista de herramientas), así que funcionan juntas, pero sus proporciones son de totales distintos y no se suman. Las cifras salen de nuestro propio trabajo, y las tuyas pueden ser otras: por eso el optimizador de la base de conocimiento calcula primero, a partir del trabajo de tu propio proyecto, si una división compensa. Cada medición es pública, con su método, su coste y sus errores: [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.es.md).

**Ver y dirigir**
- **Qué hace Claude, en vivo:** cada agente, subagente y ejecución de workflow en un solo árbol, con su modelo, effort, estado y la herramienta que ejecuta ahora.
- **El consumo de un vistazo:** la ventana de contexto, los límites de uso de 5 horas y 7 días con sus horas de reinicio, el coste estimado y las llamadas del advisor.
- **Dirigir desde el panel:** cambiar el modelo, el effort o el advisor de la sesión, elegir qué reciben los subagentes nuevos, pasar un agente en curso a otro modelo, enviar un mensaje a un agente o compactar con una pulsación.
- **Un agente atascado:** `↻3` junto a un agente cuando el mismo error volvió tres veces, para que lo veas antes de que queme más tokens.
- **Instrucciones del proyecto al día:** skills que configuran, revisan y hacen crecer, a partir del propio trabajo, la base de conocimiento que Claude Code carga en cada sesión.

**Dónde y con qué**
- Claude Code 2.1.328 o posterior, en su interfaz de terminal, en Windows, macOS o Linux. Funciona sobre la API de mods de Claude Code, que está en acceso anticipado y puede cambiar entre versiones.
- El panel se acopla junto al chat en modo de pantalla completa cuando el terminal es lo bastante ancho (unas 110 columnas); si no, `/tree` lo abre (véase [¿No aparece el panel?](#no-aparece-el-panel-escribe-tree)).
- Su interfaz habla 24 idiomas. Viene con un aspecto sci-fi, el Forge HUD, o uno clásico, con sonidos y notificaciones opcionales.

Observa, y no cambia nada salvo que elijas algo en el panel (una herramienta que la Dieta de tokens omite, también, solo con tu pulsación). No hace llamadas a modelos por su cuenta: los skills de la base de conocimiento y `/compact` se ejecutan en tu sesión cuando los pulsas, cuando el mod compacta en el umbral (activo por defecto; un interruptor lo apaga) o, con una de dos opciones apagadas por defecto, cuando el mod inicia un skill. Su única llamada de red es una comprobación diaria de su propia actualización, que puedes apagar (véase [Actualizaciones](#actualizaciones) y [PRIVACY.md](../PRIVACY.md)).

---

## Tabla de contenido

- [Novedades](#novedades)
- [Míralo en acción](#míralo-en-acción)
- [Instalación](#instalación)
  - [¿No aparece el panel? Escribe `/tree`](#no-aparece-el-panel-escribe-tree)
- [Cómo se comporta](#cómo-se-comporta)
- [Aspecto y sonido](#aspecto-y-sonido)
- [Notificaciones en Windows](#notificaciones-en-windows)
- [Uso](#uso)
- [Opciones](#opciones)
  - [Global o solo esta sesión](#global-o-solo-esta-sesión)
- [Actualizaciones](#actualizaciones)
- [Base de conocimiento](#base-de-conocimiento)
- [Dieta de tokens](#dieta-de-tokens)
- [Compactación a partir de un umbral](#compactación-a-partir-de-un-umbral)
- [Optimización de tokens](#optimización-de-tokens)
- [Desarrollo](#desarrollo)
- [Palabras clave](#palabras-clave)
- [Apoya el proyecto](#apoya-el-proyecto)
- [Licencia](#licencia)

---

## Novedades

Lo que cambió en cada versión, la más reciente primero, está en [RELEASE_NOTES.md](RELEASE_NOTES.es.md). Las guías de los skills de la base de conocimiento, de la Dieta de tokens y de la página del contexto también están en [`docs/`](./): [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.es.md), [TOKEN_DIET.md](TOKEN_DIET.es.md), [CONTEXT.md](CONTEXT.es.md), y cómo medimos lo que ahorran, [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.es.md).

## Míralo en acción

**Vídeo.** Un vídeo corto, narrado en inglés, muestra el árbol de agentes en acción. Haz clic en la imagen para verlo en YouTube. La base de conocimiento, la Dieta de tokens y la página del contexto tienen cada una un vídeo en su propia sección, más abajo.

<p align="center"><a href="https://youtu.be/8OzCFTGe6oI"><img src="video-tree.jpg" width="588" alt="Vídeo: el árbol de agentes, 1 minuto 24 segundos"></a></p>

**El árbol** (1:24). Cada agente en un solo árbol, la cabecera, un agente que espera aprobación o atascado en un fallo, el control desde el panel, una ejecución de workflow.

<p align="center"><img src="hud-working.gif" width="588" alt="El Forge HUD mientras Claude trabaja: la cabecera con el modelo, el contexto, los límites y el advisor; el árbol de agentes con un cometa recorriendo sus líneas; el registro escribiendo su fila más reciente"></p>

**Mientras Claude trabaja.** La cabecera resume la sesión: el modelo y el effort, el llenado del contexto, los límites de uso y el advisor. Debajo, cada agente es una fila con su modelo, su herramienta actual y su uso de contexto, y un cometa recorre las líneas del árbol. Un agente que choca una y otra vez con el mismo error recibe un `↻` amarillo y el recuento (aquí el explorador, `↻4 · mismo error 4×`). El registro al pie escribe lo que acaba de pasar.

<table>
  <tr>
    <td width="50%" valign="top"><img src="hud-picker.gif" width="100%" alt="Un panel de selección que se despliega bajo la cabecera: el modelo de la sesión, el que está en uso iluminado"><br><b>Paneles de selección.</b> Un <code>▾</code> abre un panel bajo la cabecera: el modelo, el effort o el advisor de la sesión, o lo que reciben los subagentes nuevos. Al elegir uno se ejecuta el mismo comando que escribirías (<code>/model</code>, <code>/effort</code>, <code>/advisor</code>), y la cabecera lo muestra pendiente hasta que surta efecto.</td>
    <td width="50%" valign="top"><img src="hud-message.gif" width="100%" alt="El panel de mensaje al pie del panel: una línea de effort y un mensaje que se escribe a un agente"><br><b>Un mensaje a un agente.</b> El <code>✎</code> en la fila de un agente abre un panel de mensaje al pie del panel. Un agente en curso lee el mensaje en su siguiente paso, y uno terminado se reanuda con él, con el effort elegido sobre el campo.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-workflow.gif" width="100%" alt="Una ejecución de workflow como una fila con sus agentes debajo y una barra de escuadrón con sus estados"><br><b>Ejecuciones de workflow.</b> Una ejecución de workflow es una fila: su nombre, sus agentes contados por estado, su tiempo y una barra de escuadrón con sus estados. Sus agentes en funcionamiento cuelgan de ella, y una pulsación en la fila los muestra todos.</td>
    <td width="50%" valign="top"><img src="hud-empty.gif" width="100%" alt="Un árbol vacío con un radar barriendo junto a las palabras Aún no hay subagentes"><br><b>Un árbol vacío.</b> Hasta que arranca el primer subagente, un radar barre junto a «Aún no hay subagentes.» La cabecera y el registro funcionan como siempre.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-knowledge.gif" width="100%" alt="La página de la base de conocimiento: lo que carga cada sesión, el veredicto de la última revisión, los botones de los skills y las opciones; una revisión rápida espera al turno, se ejecuta y cambia el veredicto a dejarlo así"><br><b>La página de la base de conocimiento.</b> <code>t</code>, luego <code>Base de conocimiento</code>: lo que carga cada sesión, el veredicto de la última revisión y lo que cambió, con un botón para cada skill. Aquí <code>► rápido</code> espera a que termine el turno de Claude, se ejecuta, y su veredicto pasa de «ordenarlo a mano» a «dejarlo así».</td>
    <td width="50%" valign="top"><img src="hud-diet.gif" width="100%" alt="La Dieta de tokens: cuatro propuestas nuevas en la página de optimizaciones, luego su página; se omiten un servidor y una herramienta, y la herramienta se devuelve"><br><b>La Dieta de tokens.</b> <code>t</code>, luego <code>Dieta de tokens</code>: lo que lleva cada petición y el proyecto nunca usa. Aquí la página de optimizaciones muestra <code>▲ 4 nuevas</code>; en la página se omiten un servidor MCP y una herramienta integrada con <code>► omitir</code>, y la herramienta se devuelve con <code>↺ devolver</code>.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="hud-boot.gif" width="100%" alt="La secuencia de arranque: el título se escribe, los sistemas informan OK y luego el panel se dibuja"><br><b>El arranque.</b> La primera vez que se abre el panel, el Forge HUD arranca: el título se escribe, los sistemas informan, y luego el panel se dibuja. La opción Movimiento, o el ajuste de movimiento reducido de Claude Code, detiene este y cualquier otro efecto.</td>
    <td width="50%" valign="top"></td>
  </tr>
</table>

## Instalación

Desde un terminal:

```bash
claude plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

Dentro de una sesión:

```text
/plugin install forge-agent-tree --marketplace JZO001/forge-agent-tree
```

### ¿No aparece el panel? Escribe `/tree`

El panel se abre solo únicamente cuando arranca una sesión, en el modo de pantalla completa de Claude Code, en un terminal de unas 110 columnas de ancho o más. En cualquier otro sitio al principio no se muestra nada, y es lo esperado:

- **Escribe `/tree` en el prompt.** Abre el panel: junto al chat en un terminal ancho de pantalla completa, y si no, en línea sobre el prompt. `/tree close` lo cierra, y `/tree` lo vuelve a traer.
- **¿Lo acabas de instalar dentro de una sesión en curso?** Ejecuta `/reload-plugins` o reinicia Claude Code primero, para que el mod se cargue.
- **¿No hay comando `/tree`?** Si otro plugin ya usa el nombre, el comando del mod es `/forge-tree`.
- **Abrir al iniciar** (una opción, activa por defecto; `o` en el panel, o `/config`) decide si se abre solo en absoluto.

## Cómo se comporta

El mod observa. Cambia algo solo cuando lo eliges en el panel:
- el modelo, el effort o el advisor de la sesión (ejecuta `/model`, `/effort` o `/advisor` por ti, como si se hubieran escrito);
- el modelo y el effort que reciben los subagentes nuevos, durante la sesión;
- el modelo de un subagente en curso, desde su próxima petición;
- un mensaje que envías a un agente desde el panel, y el effort con el que va;
- las opciones propias del mod, en su página de opciones (como las fija `/config`);
- una compactación de la conversación, una vez que la confirmas en su panel (ejecuta `/compact`, como si se hubiera escrito; un turno en curso la retiene hasta su final);
- una compactación en el umbral que fijes, con su interruptor `Por sí solo` activo (activo por defecto; apagado, llega en su lugar un aviso; véase [Compactación a partir de un umbral](#compactación-a-partir-de-un-umbral));
- un skill de la base de conocimiento, desde el `►` de su página (ejecuta el skill, como si se hubiera escrito);
- los dos ajustes de la política de la base de conocimiento de un proyecto (`AI/README.md`): el modo de aprendizaje y los límites de tamaño, cada uno con una copia de seguridad antes.

Solo tres opciones dejan que el mod inicie algo por sí mismo: dos, un skill de la base de conocimiento, ambas apagadas por defecto (véase [Base de conocimiento](#base-de-conocimiento)); y una, una compactación, activa por defecto (véase [Compactación a partir de un umbral](#compactación-a-partir-de-un-umbral)). Cualquier otro hook pasa su evento sin cambios, y lo mismo ocurre con un fallo del mod.

## Aspecto y sonido

Viene con un aspecto sci-fi, el **Forge HUD**: una barra de título con una lámpara de estado, rieles con etiqueta entre los grupos, barras LED, la sesión principal como un núcleo violeta en la raíz del árbol, paneles entre esquinas de corchete, una paleta de neón y una placa azul marino en un tema oscuro. Y se mueve: un cometa recorre cada línea del árbol, el núcleo late mientras Claude trabaja, las filas nuevas del registro se escriben solas, el nombre de un agente nuevo se materializa, uno terminado destella, uno fallido tiene un glitch, los paneles se despliegan, pasa una línea de escaneo, un radar barre un árbol vacío, y el panel arranca la primera vez que se abre. El aspecto clásico está a una opción de distancia, y la opción Movimiento detiene todo esto. También puede reproducir **sonidos sci-fi** para lo que ocurre: una llamada al advisor, un agente que arranca, termina, falla o espera, el final de un turno, una alerta roja, el contexto que llega al umbral de la compactación, el encendido del panel. Están activos por defecto, salvo el de la llamada al advisor y el del arranque de un agente nuevo; cada uno tiene su propio interruptor.

También envía **notificaciones** por el canal de notificaciones propio de Claude Code, para que te lleguen también lejos del terminal: cuando un agente te espera, falla un agente o una ejecución de workflow, termina una ejecución de workflow, está lista la respuesta principal a tu prompt (no cuando la detuviste con Esc, ni para un turno que despertó una tarea en segundo plano) o sube una alerta roja. Un tipo llega como mucho cada 10 segundos (el ajuste Intervalo en la página de notificaciones: apagado, 5, 10, 20, 30 o 60 segundos); lo que llega mientras tanto se funde en la siguiente. En la aplicación de escritorio de Claude una notificación solo se muestra si no has vuelto a la sesión en 20 segundos (o el intervalo, donde sea más corto); un terminal la muestra de inmediato, según lo permita su canal de notificaciones. Donde Claude Code no tiene canal en el terminal (Windows Terminal, por ejemplo), en Windows el mod la muestra él mismo como notificación de Windows (véase [Notificaciones en Windows](#notificaciones-en-windows)). Están activas por defecto, y cada una tiene su propio interruptor; la página de notificaciones muestra qué pasó con la última.

## Notificaciones en Windows

Claude Code envía una notificación por el canal que nombran sus ajustes (`/config` → Notificaciones). Dejado en `auto`, ese canal no encuentra nada en Windows Terminal, así que por sí solo no se mostraría ninguna notificación allí. En ese caso el mod muestra él mismo sus notificaciones:

- **Como una notificación de Windows**, mediante Windows PowerShell, que viene con Windows 10 y 11 (sin módulo que instalar). Windows la lista bajo **Windows PowerShell**, con el título `Agent Tree // Forge`.
- **En silencio**, ya que los sonidos propios del mod hablan por ella (con Sonido activo).
- **Una por tipo** en el centro de notificaciones: una más nueva sustituye a la anterior, para que no se acumulen.
- **De inmediato**: un terminal no tiene un «solo cuando estás ausente», así que con los interruptores por defecto el final de cada respuesta principal trae una también. Cualquier evento se puede apagar en la página de notificaciones (`o`, luego `Eventos de notificación`).
- **Solo donde Claude Code no tiene canal**: nunca cuando apagaste las notificaciones en Claude Code, ni cuando elegiste allí un canal, como la campana del terminal.
- **Windows decide si se muestra el aviso**: con No molestar, o con las notificaciones apagadas para Windows PowerShell, solo llega al centro de notificaciones.

La página de notificaciones muestra qué pasó con la última bajo su título (`última: ✓ enviada como notificación de Windows`, o por qué no se mostró nada), y el `►` de allí envía ahora una prueba de cualquier evento.

## Uso

- En modo de pantalla completa, el panel se abre junto al chat cuando arranca una sesión, si el terminal es lo bastante ancho (unas 110 columnas o más).
- Si no, o tras cerrarlo, ábrelo con `/tree`. Ciérralo con `/tree close`.
- Pulsa `ctrl+x tab` para dar el foco al panel. Entonces:
  - `↑` / `↓` se mueven entre los botones del panel (la fila de un agente tiene dos o tres: la fila, `✎`, y el modelo de un agente en curso).
  - `Enter` o un clic abre la transcripción de un agente en la vista principal.
  - La fila `main` vuelve a la conversación.
  - `f` muestra u oculta los agentes terminados.
  - `l` muestra u oculta el registro. Tanto `f` como `l` se recuerdan para las próximas sesiones.
  - `o` abre la página de opciones: cada opción del mod, conmutada o cambiada por pasos con una pulsación (`activo`/`apagado`, `− 5 +`), y el idioma. Las elecciones van a los ajustes de Claude Code, como las guarda `/config`, para cada sesión. Su fila `Eventos de sonido ▸` abre la página de sonidos: cada sonido con `►` para oírlo ahora y su propio interruptor. Su fila `Eventos de notificación ▸` abre la página de notificaciones: cada notificación con `►` para enviar una prueba ahora (un aviso dice si salió, y por qué canal) y su propio interruptor.
  - `t` abre la página de optimizaciones, una fila por cada forma de gastar menos tokens. `Base de conocimiento` abre la página de la base de conocimiento (véase [Base de conocimiento](#base-de-conocimiento)), y `Contexto` la página del contexto: compactar ahora, y el umbral a partir del cual el panel dice que compactar compensa (véase [Compactación a partir de un umbral](#compactación-a-partir-de-un-umbral)). Un `▲` amarillo junto a `t` dice que una de ellas necesita un vistazo.
  - `h` abre la leyenda; también dice cómo cerrar el panel (`/tree close`) y abrirlo de nuevo (`/tree`). En una página (opciones, sonidos, notificaciones, optimizaciones, base de conocimiento, contexto), `h` abre la ayuda propia de esa página, que explica todas sus filas y botones.
  - Una ayuda o una página más alta que el panel se pagina: `j` baja una página, `k` sube una página, y la fila `▲  ▼  9–16 / 34` sobre las teclas hace lo mismo. No se omite nada.
  - En las páginas, lo que se puede pulsar es cian: `►` ejecuta algo ahora, `●` marca el valor en uso, y `○` otro que una pulsación elige.
- `▾Opus 5.5 · ▾xhigh` en la segunda fila: pulsa el modelo o el effort para elegir otro en un panel bajo la cabecera. El panel ejecuta `/model` o `/effort` por ti, así que Claude Code también guarda la elección como predeterminada para las sesiones nuevas, como hace cuando los escribes. Hasta que surte efecto, la fila lo muestra pendiente (`→ Sonnet`).
- `◆ ▾Fable 5.2 advisor`: púlsalo para elegir el advisor (Fable, Opus, Sonnet) o apagarlo; el panel ejecuta `/advisor` por ti.
- `▾47%` en la fila de contexto: púlsalo para compactar la conversación. Un panel bajo la cabecera dice lo que lee la compactación y te pide confirmar (`► compactar ahora`); el panel ejecuta entonces `/compact` por ti. Mientras Claude trabaja espera al final del turno (`‖ en cola`), luego la fila dice `compactando`. Donde el contexto ha llegado al umbral de la compactación, el `▾` late (véase [Compactación a partir de un umbral](#compactación-a-partir-de-un-umbral)).
- `agents  model: ▾auto   effort: ▾auto`: lo que reciben los subagentes nuevos, solo esta sesión. Un modelo elegido aquí se aplica incluso donde Claude pide otro (no a forks, ejecuciones reanudadas ni agentes de workflow). Un effort elegido aquí acompaña a cada petición de los subagentes que arranquen después; los agentes que ya trabajan conservan el suyo. Un `/resume` devuelve la elección de la sesión.
- `▾Haiku 5.5 · low` en la fila de un subagente en curso: pulsa el modelo para pasar a ese agente a otro desde su próxima petición (`auto` le devuelve el suyo). Un modelo nuevo vuelve a leer el contexto del agente a su propio precio. El resto de la fila sigue abriendo la transcripción del agente. El effort de un agente en curso no se puede cambiar: Claude Code conserva el nivel con el que arrancó su ejecución.
- `✎` en la fila de un agente: escribe un mensaje a ese agente. Se abre un panel enmarcado al pie del panel, con el effort con el que enviarlo (`auto` conserva el propio del agente), y debajo un campo de tres líneas que se desplaza (`↑` / `↓` se mueven en él); `Enter` envía, `Shift+Enter` empieza una línea nueva, `×` cierra. Un agente en curso lo lee en su próxima petición; uno terminado se reanuda con él. El registro anota cada mensaje enviado; uno que no se entregó mantiene el panel abierto y dice por qué. Lo que escribiste se conserva mientras el panel está cerrado.
- `▣ review-changes  × 6  4✓ 1⠹ 1✗` es una ejecución de workflow: una fila para toda la ejecución, con su nombre, cuándo empezó (donde hay sitio), cuántos agentes inició y en qué punto están, y su tiempo. Debajo están los agentes que trabajan, esperan o fallaron; los terminados solo se cuentan. Pulsa la fila para mostrar todos sus agentes, y otra vez para plegarlos (`f` muestra los de todas las ejecuciones). La descripción del script del workflow está en la línea de abajo. El registro anota cuándo empieza y cómo termina una ejecución, no cada uno de sus agentes. Los agentes de una ejecución no admiten mensaje ni cambio de modelo: en una prueba, un mensaje enviado a uno no llegó al workflow sino que inició después una segunda ejecución de ese agente.
- `+ n más` al pie del árbol, donde el panel no puede contener cada agente: púlsalo para recorrer por páginas todo el árbol, una fila un agente, con la cabecera y las teclas en su sitio. `▲` y `▼` pasan la página (cada página conserva la última fila de la anterior), `×` vuelve. Cuando todo vuelve a caber (un panel más alto, agentes que terminan), el panel vuelve solo.
- `▾en` al final de la fila superior es el idioma del panel. Púlsalo (un clic, o `ctrl+x tab`, las flechas y `Enter`) y elige uno de 24 en el panel que se abre bajo la cabecera: English, Magyar, Čeština, Dansk, Deutsch, Español, Français, Hrvatski, Italiano, Nederlands, Norsk, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Suomi, Svenska, Türkçe, Ελληνικά, 日本語, 한국어, 中文. La elección se conserva para cada sesión. Hasta que elijas, el panel sigue el ajuste `language` de Claude Code, luego el idioma de visualización del sistema, y si no el inglés.

| Signo | Significado |
|---|---|
| `⠹` | en curso (el spinner se dibuja con el color del modelo) |
| `✓` | hecho (verde) |
| `✗` | con error |
| `■` | detenido (amarillo) |
| `◌` | iniciando (con el color del modelo) |
| `‖` | esperando |
| `○` | inactivo (con el color del modelo) |
| `◆` | llamada al advisor (una herramienta del servidor; Claude decide cuándo llamarla). Justo bajo la fila de contexto, el bloque del advisor muestra su modelo, cuántas llamadas hicieron la sesión principal y los agentes, la última llamada (quién, hace cuánto, cuánto duró) y la duración media de las llamadas |
| `◆2` | junto a un agente: consultó dos veces al advisor |
| `ctx` | proporción de la ventana de contexto como clima, la escala de token-weather: ☀ <25 % amarillo, ☁ <50 % cian, ☂ <75 % azul, ☇ <90 % magenta, ↯ 90 %+ rojo |
| `643.6k / 1M` | la fila de contexto: tokens en uso sobre la ventana, como los escribe la franja de token-weather |
| `▾47%` | la proporción del contexto; púlsala para compactar la conversación (ejecuta `/compact` una vez que confirmas); late donde compactar compensa (el aviso de compactación) |
| `‖ en cola` / `compactando` | una compactación que pediste, esperando al final del turno, y luego ejecutándose; un skill de la base de conocimiento muestra `‖ en cola`, luego un spinner, del mismo modo |
| `▲ +23.7k` / `▼` | cómo creció o se redujo el contexto durante el último turno principal (una compactación lo reduce) |
| `~` | la proporción de contexto es una estimación local: justo tras un arranque, un `/resume`, un `/clear` o una compactación, hasta que la primera respuesta la mide |
| `≈$` | estimación de coste del lado del cliente, no la factura |
| `sesión` / `todo` | el uso del plan, una fila por ventana (las 5 horas de la sesión; las de la semana, que cuenta el uso de todos los modelos): una barra y la proporción usada (verde, amarillo desde el 60 %, rojo desde el 90 %; ambos son opciones), luego cuándo se reinicia, la hora local (otro día por su nombre: `viernes 18:12`) y cuánto falta (`reinicio 16:24 · en 2h12min`). Los paneles estrechos las llaman `5h` y `7d`. Las filas aparecen cuando una respuesta ha informado de los límites, y solo en una suscripción; desde el arranque de una sesión se muestran los últimos conocidos, marcados con `~` (sin las ventanas ya reiniciadas), hasta que una respuesta los confirma. Un /resume o /clear los conserva: son de la cuenta, no de la sesión |
| `▾en` | el idioma del panel; púlsalo para elegir uno de 24 |
| `▾Opus 5.5` / `▾xhigh` | el modelo y el effort de la sesión; púlsalos para cambiarlos (ejecuta `/model` / `/effort`) |
| `→ Sonnet` | un modelo o effort que pidió el panel, hasta que ha surtido efecto |
| `◆ ▾Fable 5.2` | el advisor; púlsalo para cambiarlo o apagarlo (ejecuta `/advisor`) |
| `agents ▾auto` | lo que reciben los subagentes nuevos, esta sesión: su modelo y effort |
| `▾Haiku 5.5` | en la fila de un agente en curso: cambia su modelo desde su próxima petición |
| `▾→Sonnet` | un cambio para un agente en curso, hasta que una petición ha salido con él |
| `✎` | junto al modelo de un agente: enviarle un mensaje (uno terminado se reanuda) |
| `▣` | una ejecución de workflow, con sus agentes debajo, con el color de línea del árbol (rojo cuando falló); púlsala para mostrar todos sus agentes |
| `× 6  4✓ 1⠹ 1✗` | los agentes de una ejecución de workflow: cuántos inició, luego cuántos están hechos (verde), trabajando (el color del modelo), con error (rojo); esperando `‖` y detenidos `■` en amarillo |
| `▲  ▼  9–16 / 34  ×` | el árbol entero de una página en una página, tras pulsar `+ n más`: pasar la página, qué filas se muestran de cuántas, volver |
| `▲  ▼  9–16 / 34` | una ayuda o una página más alta que el panel; `j` y `k` también pasan la página |
| `►` | en una página: ejecuta algo ahora (un skill, un sonido, una notificación de prueba, una compactación) |
| `●` / `○` | en una página: el valor en uso / otro, que elige una pulsación |
| `▲` junto a `t` | una de las páginas de optimizaciones necesita un vistazo: la base de conocimiento (un límite de tamaño superado, un veredicto que pide trabajo, una compactación de la que aprender), la Dieta de tokens (propuestas nuevas) o el contexto (el aviso de compactación) |
| `↻3` junto a un agente | el mismo error volvió 3 veces en sus últimas llamadas (el signo de bucle de la Dieta de tokens; solo observa) |
| `· high` | effort, junto al modelo de la sesión y de cada agente: low, med, high, xhigh, max (panel estrecho: lo, md, hi, xh, mx) |

## Opciones

Se fijan en la página de opciones del panel (`o`) o desde `/config`; ambos las guardan igual. Son **globales**: Claude Code las guarda en tus ajustes de usuario (`~/.claude/settings.json`, bajo `pluginConfigs`), para cada sesión y cada proyecto. Una copia ejecutada con `--plugin-dir` conserva las suyas (`forge-agent-tree@inline`), aparte de una instalada.

| Opción | Predeterminado | |
|---|---|---|
| Abrir al iniciar | activo | Abre el panel cuando arranca una sesión interactiva |
| Forge HUD | activo | El aspecto sci-fi; apagado: el aspecto clásico. En un tema claro o ANSI conserva los colores con nombre de Claude Code y no dibuja placa |
| Movimiento | activo | El spinner mientras Claude trabaja; una luz que recorre las barras de tres celdas o más, y un pulso por cada línea del árbol, también en reposo. El ajuste de movimiento reducido de Claude Code también lo apaga |
| Ancho | 56 | Columnas que pide el panel acoplado; un ancho arrastrado a mano prevalece |
| Filas del registro | 5 | Cuántas filas del registro muestra el panel (de 0 a 20; la vista estrecha, como mucho una); 0 oculta el registro |
| Límites: amarillo desde | 60 | La proporción (%) desde la que la barra de la sesión o de todos los modelos pasa a amarillo, y la lámpara del HUD muestra PRECAUCIÓN |
| Límites: rojo desde | 90 | La proporción (%) desde la que pasa a rojo, y la lámpara muestra CRÍTICO; por encima del amarillo |
| Sonido | activo | Todos los sonidos del panel a la vez; cada evento tiene su propio interruptor en la página de sonidos: agente listo, fallo de agente, agente en espera, turno completo, alerta roja, compactación y arranque están activos, la llamada al advisor y el agente desplegado están apagados. macOS los reproduce él mismo, Windows mediante PowerShell, Linux mediante `paplay` o `aplay` |
| Notificaciones | activo | Todas las notificaciones a la vez, por el canal de notificaciones de Claude Code (`/config`); cada evento tiene su propio interruptor en la página de notificaciones, todos activos: agente en espera, fallo, workflow terminado, turno completo, alerta roja; y el Intervalo de allí, 10 segundos por defecto, es cada cuánto llega como mucho un tipo. El texto nombra el agente, la ejecución de workflow o el comienzo de tu prompt. En Windows, donde Claude Code no tiene canal en el terminal, el mod la muestra como notificación de Windows mediante PowerShell (véase [Notificaciones en Windows](#notificaciones-en-windows)) |
| Línea sobre el prompt | activo | Mientras el panel está cerrado, una línea sobre el prompt se lee como la de token-weather, con la barra de contexto propia del panel donde token-weather dibuja su gráfico, y los agentes que trabajan a continuación: `☁ Nublado  47%  94.0k / 200k  ████▊░░░░░  ▲ +23.7k último turno  ⠹ 2 en curso · 1 esperando`. Donde también está la línea propia de token-weather, esta conserva solo los agentes que trabajan |
| Actualización automática | activo | Una vez al día, una copia instalada desde el marketplace consulta en GitHub si hay una versión más nueva y la instala (véase [Actualizaciones](#actualizaciones)) |
| Base de conocimiento: revisar con | script | Cómo cuenta la revisión de la base de conocimiento cuando la inicia su página: `script` (Node; exacto, menos tokens) o `modelo` (sin Node; más tokens, menos exacto). `apagado` no muestra cifras en vivo en la página, solo las del último informe, y ninguna automatización (véase [Base de conocimiento](#base-de-conocimiento)) |
| Base de conocimiento: automatización | activo | Vuelve a contar las cifras de la página de la base de conocimiento al arrancar, tras un turno que editó un archivo de la base de conocimiento y con su temporizador; un problema pone un `▲` amarillo junto a `t`. Solo lee archivos y no cuesta tokens |
| Base de conocimiento: temporizador | 10 | Con la automatización activa, también cuenta cada tantos minutos (0, 5, 10 o 30), para que se vea también una edición hecha en otro editor |
| Base de conocimiento: autorrevisión | apagado | Con la automatización activa, ante un problema nuevo el mod inicia por sí mismo la revisión rápida, una vez por cada estado de la base de conocimiento, cuando Claude está inactivo. Cuesta tokens |
| Base de conocimiento: autoaprendizaje | apagado | Tras compactar la conversación, el mod inicia el aprendizaje por sí mismo al final del turno, una vez por compactación. Cuesta tokens |
| Dieta de tokens | activo | Mide lo que lleva cada petición y este proyecto nunca usa, a partir de las transcripciones locales del proyecto; sin tokens (véase [Dieta de tokens](#dieta-de-tokens)) |
| Dieta de tokens: signo de bucle | activo | `↻n` junto a un agente cuando el mismo error volvió n veces en sus últimas 40 llamadas; solo observa |
| Dieta de tokens: omitir herramientas | activo | Propone las herramientas y los servidores MCP que el proyecto nunca usó; `► omitir` saca uno de las sesiones de este proyecto, `↺ devolver` lo trae de vuelta. Apagado: no se propone ni se omite nada |
| Compactación: umbral | 50 | Al final de un turno, a partir de esta proporción (%) de la ventana de contexto, el panel dice que compactar compensa: el `▾` de la cabecera late, un sonido y un aviso emergente una vez. De 20 a 90 en pasos de 5, o apagado; nunca antes de que el contexto haya crecido 200k tokens sobre la última base (véase [Compactación a partir de un umbral](#compactación-a-partir-de-un-umbral)) |
| Compactación: por sí solo | activo | En el umbral, el mod ejecuta `/compact` por sí mismo al final del turno, en lugar del aviso; nunca mientras trabaja un subagente o una ejecución de workflow. Cuesta una llamada de resumen, y se pierden detalles |
| Compactación: aviso emergente | activo | El aviso emergente que acompaña al aviso de compactación, una vez por ciclo; ninguno mientras el mod compacta por sí solo. Su sonido está en la página de sonidos (`Compactación`) |

### Global o solo esta sesión

Lo que fija el panel, y cuánto dura:

| Se conserva | Qué | Dónde |
|---|---|---|
| **Global**, cada sesión | las opciones de arriba | Los ajustes de usuario de Claude Code (`pluginConfigs`) |
| | el idioma del panel (`▾en`) | el almacén propio del mod |
| | el modelo (`▾Opus 5.5`), el effort (`▾xhigh`) y el advisor (`◆ ▾Fable`) de la sesión | Los ajustes de Claude Code: el panel ejecuta `/model`, `/effort` y `/advisor`, que los guardan como predeterminados para las sesiones nuevas |
| | si se muestran los agentes terminados (`f`) y el registro (`l`) | el almacén propio del mod |
| | cuándo se hizo la última comprobación de actualización (una vez al día, véase [Actualizaciones](#actualizaciones)) | el almacén propio del mod |
| **Este proyecto** | el modo de aprendizaje y los límites de tamaño de la base de conocimiento | la política del proyecto, `AI/README.md`, que cambia la página de la base de conocimiento (con una copia de seguridad en `AI/.kb/`); todos los que trabajan en el proyecto la comparten una vez que se hace commit |
| | qué estado de la base de conocimiento ha revisado el mod por sí mismo (Base de conocimiento: autorrevisión) | el almacén propio del mod, por carpeta de proyecto |
| | la medición de la Dieta de tokens, las herramientas que omitiste o conservaste | el almacén propio del mod, por carpeta de proyecto |
| **Solo esta sesión** | el modelo y el effort que reciben los subagentes nuevos (`agents  model: ▾auto   effort: ▾auto`) | el almacén propio del mod, por sesión: un `/resume` los devuelve, una sesión nueva empieza en `auto` |
| | un subagente en curso pasado a otro modelo | ese agente, mientras se ejecuta |
| | el effort enviado con un mensaje a un subagente | las siguientes peticiones de ese agente |
| | los ajustes de la compactación, donde rige `Esta sesión` en la página del contexto (lo predeterminado) | el registro de la sesión: un `/resume` los trae de vuelta; una sesión nueva empieza con una copia de los globales |
| | las ejecuciones de workflow abiertas o plegadas, la vista mostrada (árbol, una ayuda, una página) | hasta que termina la sesión |

## Actualizaciones

Claude Code actualiza los plugins de un marketplace solo donde ese marketplace tiene la actualización automática activada, y para los marketplaces distintos de los oficiales está apagada. Así que el mod comprueba por sí mismo:

- **Cuándo:** una vez al día, cuando arranca una sesión interactiva; nunca retiene el arranque.
- **Cómo:**
  1. `claude plugin list --json` le dice la versión instalada, y si vino de un marketplace. Una copia ejecutada desde una carpeta (`--plugin-dir`) nunca se actualiza.
  2. Una petición lee la versión en el `plugin.json` del repositorio en GitHub.
  3. Solo cuando esa es mayor ejecuta `claude plugin update forge-agent-tree@<marketplace>`.
- **Después:** un aviso dice que la versión nueva está instalada; `/reload-plugins` o un reinicio la carga. Si la actualización falla, el aviso da el comando para ejecutar a mano, y esa versión no se vuelve a intentar.
- **Apagado:** la opción Actualización automática (la página de opciones, o `/config`), o cualquiera de estas variables definida: `DO_NOT_TRACK`, `DISABLE_AUTOUPDATER`, `DISABLE_UPDATES`, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`.
- **Privacidad:** lo que envía la comprobación y a quién está en [PRIVACY.md](../PRIVACY.md).

La actualización automática propia de Claude Code también se puede activar para este marketplace: `/plugin` → Marketplaces → `forge-agent-tree` → activar la actualización automática.

## Base de conocimiento

Claude Code carga el archivo de instrucciones de un proyecto (`CLAUDE.md`, y lo que importa) en cada sesión y cada agente que inicia. El mod trae cuatro skills que lo mantienen pequeño y al día:

- **`forge-kb-init`** configura un núcleo pequeño (`AGENTS.md`) con un mapa de archivos de tema, que una tarea lee solo cuando los necesita, una política y una regla de aprendizaje. Hace unas preguntas, propone los archivos y los escribe solo tras tu aprobación. Nunca sobrescribe.
- **`forge-kb-check`** revisa el tamaño, las repeticiones, el texto obsoleto, las contradicciones y las referencias rotas, y dice si dejarlo, ordenarlo o dividirlo. Solo lee.
- **`forge-kb-learn`** conserva lo que enseñó una sesión, con un listón estricto y con evidencia. Escribe por sí solo y lo registra, o propone primero, según diga la política del proyecto.
- **`forge-kb-optimize`** divide el núcleo donde compensa: primero estima, a partir de las tareas recientes del propio proyecto, lo que sale del núcleo frente a lo que las tareas volverían a leer, y traslada el texto palabra por palabra solo donde el balance compensa. También divide los archivos de tema que superan su límite de tamaño, en un solo nivel y por secciones, ordena lo que encontró la revisión y, si se lo pides, recorre cada línea. Escribe solo tras tu aprobación, con una copia de seguridad.

Pulsa `t`, luego `Base de conocimiento`. La página muestra lo que carga cada sesión, el veredicto de la última revisión y lo que cambió desde entonces, con un botón para cada skill, y el modo de aprendizaje y los límites de tamaño de la política. Hasta que la base de conocimiento esté configurada, un bloque `Primeros pasos` en su lugar numera los pasos y marca el que toca. Una ejecución es un turno normal de tu sesión y cuesta tokens. Nada se ejecuta por sí solo salvo que actives una de dos opciones.

<p align="center"><a href="https://youtu.be/laduIZAkhlU"><img src="video-knowledge-base.jpg" width="588" alt="Vídeo: la base de conocimiento, 1 minuto 19 segundos"></a></p>

**La base de conocimiento** (1:19). Init pregunta y propone, una revisión da su veredicto, el trabajo la amplía y el optimizador planifica una división.

Todo sobre ella, desde la primera configuración hasta los veredictos, está en [KNOWLEDGE_BASE.md](KNOWLEDGE_BASE.es.md).

## Dieta de tokens

Cada petición lleva las herramientas de la sesión, la lista de las herramientas que puede cargar bajo demanda, las instrucciones de los servidores MCP y la lista de skills, las use el trabajo o no. La Dieta de tokens mide, a partir de las propias sesiones del proyecto en tu máquina, lo que cada petición lleva y el proyecto nunca usa, en tokens por petición y como coste semanal.

- **Las herramientas y los servidores MCP** que ninguna sesión usó en al menos 10 sesiones a lo largo de dos semanas se proponen: `► omitir` saca uno de las sesiones de este proyecto, `✕ conservar` detiene la propuesta, `↺ devolver` trae uno de vuelta. Una conversación en curso conserva sus herramientas hasta su próxima compactación, para que su caché se mantenga.
- **El signo de bucle:** `↻3` junto a un agente cuando el mismo error volvió tres veces en sus últimas llamadas. Solo observa.
- **Sin llamada a un modelo, sin tokens, sin archivo escrito.** La superficie de trabajo, tus propias herramientas y la web nunca se proponen.

<p align="center"><a href="https://youtu.be/pPYuRon8Kic"><img src="video-token-diet.jpg" width="588" alt="Vídeo: la dieta de tokens, 1 minuto 34 segundos"></a></p>

**La Dieta de tokens** (1:34). Lo que lleva cada petición y el proyecto nunca usa: se omite con una pulsación y se devuelve con la misma facilidad.

Pulsa `t`, luego `Dieta de tokens`. Todo sobre ella está en [TOKEN_DIET.md](TOKEN_DIET.es.md).

## Compactación a partir de un umbral

Cada petición lee toda la conversación desde la caché de prompts. En una ventana de 1M, una conversación puede crecer hasta cientos de miles de tokens antes de que Claude Code la compacte por sí solo (cerca del límite de la ventana, o tras una hora de inactividad aproximadamente), y cada petición paga por todo ello. Una compactación deja en su lugar un resumen, así que las peticiones posteriores llevan menos.

- **Por sí solo por defecto:** al final de un turno, donde el contexto ha llegado al umbral (50 % por defecto), el mod ejecuta `/compact` por sí mismo, sin sonido ni aviso emergente; el registro lo anota.
- **Un aviso, con un interruptor:** con `Por sí solo` apagado, en su lugar late el `▾` de la cabecera, la página del contexto dice lo que compactar ahora ahorra por petición, y llegan una vez un sonido y un aviso emergente. Tú decides: la fila `Contexto` de la página compacta tras una confirmación.
- **Solo donde compensa:** nunca antes de que el contexto haya crecido 200k tokens sobre la última base (lo que llevaba una petición justo después de la última compactación), nunca por encima del 90 % (la propia de Claude Code va primero), no mientras trabaja un subagente o una ejecución de workflow, y no en los 10 minutos siguientes a la última compactación. En una ventana de 200k esto casi nunca se cumple, y allí basta la compactación propia de Claude Code.
- **Global o esta sesión:** los ajustes son los propios de esta sesión (lo predeterminado), o las opciones globales (`/config`). Una sesión empieza con ambos iguales y los conserva a través de un `/resume`. Un cambio hecho en la página se queda en esta sesión; para cambiarlos para las sesiones nuevas, elige primero `Global`, o fíjalos en `/config`.

<p align="center"><a href="https://youtu.be/N6A0VEofMAQ"><img src="video-context.jpg" width="588" alt="Vídeo: la página del contexto, 1 minuto 4 segundos"></a></p>

**La página del contexto** (1:04). Dónde está la conversación, una compactación en el umbral al final de un turno, o solo un aviso.

Una compactación cuesta una llamada de resumen, y se pierden detalles: Claude puede volver a leer archivos. Pulsa `t`, luego `Contexto`. Todo sobre ella está en [CONTEXT.md](CONTEXT.es.md); cómo le pusimos precio con transcripciones reales, en [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.es.md#compactación-a-partir-de-un-umbral).

## Optimización de tokens

Trabajamos en formas de gastar menos tokens sin empeorar las respuestas.

- **La optimización de la base de conocimiento** mantiene pequeño lo que carga cada sesión: un núcleo, y archivos de tema que se leen solo cuando una tarea los necesita. La configuración, la revisión, el aprendizaje y el optimizador vienen con el mod (véase [Base de conocimiento](#base-de-conocimiento)); el método funciona también a mano.
- **La Dieta de tokens** mide lo que lleva cada petición y un proyecto nunca usa, y omite con una pulsación las herramientas sin usar (véase [Dieta de tokens](#dieta-de-tokens)).
- **La compactación a partir de un umbral** compacta la conversación en cuanto compactar compensa (activa por defecto) o, con ese interruptor apagado, dice cuándo compensa (véase [Compactación a partir de un umbral](#compactación-a-partir-de-un-umbral)).
- **Las pistas de delegación** siguen en fase de investigación. Cuando una tarea se puede dividir, el modelo entregaría partes de ella a subagentes, cada uno con un modelo y un nivel de effort adecuados a la parte.

Lo documentamos abiertamente: el método, las mediciones, los costes y los errores están en [TOKEN_OPTIMIZATION.md](TOKEN_OPTIMIZATION.es.md).

## Desarrollo

```bash
claude --plugin-dir .       # load the mod from this folder; saving a file reloads it
claude plugin validate .    # read the manifest and the hooks module as the engine will
claude plugin test .        # run tests/*.test.ts(x) against the engine
```

Archivos:
- `hooks/register.tsx`: los hooks.
- `hooks/model.ts`: los cambios de estado como funciones puras.
- `hooks/layout.ts`: el panel como filas ajustadas a sus columnas y filas.
- `hooks/format.ts`: nombres, números y anchos; horas en el idioma del panel.
- `hooks/words.ts` y `hooks/langs-*.ts`: las palabras del panel en cada uno de sus 24 idiomas.
- `hooks/update.ts`: la comprobación diaria de actualización, como decisiones puras.
- `hooks/kb/`: las decisiones de la base de conocimiento como funciones puras, compartidas por los scripts de los skills y el panel.
- `scripts/`: la entrada Node de los skills (Node 22.18 o posterior); solo lee y escribe archivos.
- `skills/forge-kb-*/`: los skills de la base de conocimiento.
- `types/index.d.ts`: el contrato de `$.state`.

## Palabras clave

Agent Tree // Forge, forge-agent-tree, Forge, Claude Code plugin, Claude Code mod,
Claude Code mods API, Claude Code marketplace, TypeScript, Claude Code agent monitor,
Claude Code usage monitor, Claude Code real-time dashboard, Claude Code subagent visualization,
Claude Code token usage tracker, Claude Code cost tracker, Claude Code context window monitor,
Claude Code agent observability, Claude Code terminal dashboard, Claude Code rate limit monitor,
Claude Code agent management, Claude Code HUD, AI coding assistant, AI agent monitoring,
AI agent observability, multi-agent workflows, real-time agent tree, interactive subagent control,
Claude Code workflow visualization, Claude Code model switching, Claude Code effort control,
Claude Code advisor monitoring, Claude Code agent messaging, Claude Code usage limits,
Claude Code 5-hour and 7-day limits, LLM token usage tracking, LLM cost estimation,
context window visualization, terminal UI, TUI, cross-platform developer tools, Windows, macOS,
Linux, multilingual interface, desktop notifications,
CLAUDE.md, AGENTS.md, Claude Code knowledge base, project instructions, Claude Code skills,
context engineering, token optimization, Claude Code compact.

---

## Apoya el proyecto

**Agent Tree // Forge** se desarrolla y mantiene de forma independiente y se ofrece de forma gratuita.

Si este plugin te ahorra tiempo de desarrollo, ayuda a tu negocio o hace más fácil tu trabajo diario, considera dar una ⭐ al repositorio en GitHub.

- ⭐ [Da una estrella al repositorio](https://github.com/JZO001/forge-agent-tree/stargazers)
- 💬 Comparte tus comentarios y experiencias
- 🐛 [Informa de errores y sugiere mejoras](https://github.com/JZO001/forge-agent-tree/issues)
- 📢 Recomienda el plugin a otros desarrolladores
- ☕ Considera patrocinar su desarrollo continuado

Incluso una simple estrella en GitHub es una forma significativa de dar las gracias.

**El código abierto se puede usar gratis, pero no es gratis de crear y mantener.**

---

## Licencia

Apache-2.0
