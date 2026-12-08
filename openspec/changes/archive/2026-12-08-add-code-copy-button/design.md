# Design

## Context

Shiki resuelve el resaltado en build (`github-dark-high-contrast`, ver `astro.config.mjs`), de modo que cada bloque llega al navegador como un `<pre class="astro-code">` estático con su `<code>`. No existe hoy ningún botón ni script de copiado en el contenido. Los estilos de `pre` viven en `src/pages/blog/[slug].astro` bajo `.article-content`, y el `pre` tiene `overflow-x: auto`.

El sitio ya tiene un patrón de copia y analítica en `ShareButton.astro`: `navigator.clipboard.writeText`, etiqueta temporal «Copiado ✓», región `role="status"` y `dataLayer.push(['event', ...])` (Partytown solo reenvía `dataLayer.push`, ver `astro.config.mjs`). Este change sigue ese patrón.

En los 14 posts hay 154 bloques reales: 115 con lenguaje de código y 39 `text`/`txt` (salida de terminal, trazas y prompts). Ver `proposal.md` para el motivo y el alcance, y `specs/blog/spec.md` para los requisitos.

## Goals / Non-Goals

**Goals:**
- Botón de copiar en los bloques de código de `/blog/<slug>`, con mejora progresiva (sin JS, el bloque sigue igual).
- Regla de elegibilidad por lenguaje, con un meta `copy` para las excepciones.
- Evento GA `copy_code` por el mismo camino que el evento `share`.

**Non-Goals:**
- `/lab` y `/como-se-hace` (decisión del autor): sus bloques de código no cambian. Si algún día se amplía, el script y los estilos tendrían que extraerse de `[slug].astro` a un módulo compartido.
- Números de línea, cabecera con el nombre del lenguaje o resaltado de líneas.
- Interpretar o limpiar el contenido al copiar (por ejemplo, quitar `$ `): se corrige en el contenido, no en el código.

## Decisions

### D1. Script cliente que inyecta el botón, no un transformer que lo renderiza
El botón se añade desde un `<script>` de la página, que recorre los `pre.astro-code` de `.article-content`. Es mejora progresiva: sin JS no hay botón inerte que ocultar. Alternativa descartada: renderizar el botón en build con un transformer de Shiki. Evita el instante antes de ejecutar el JS, pero deja un control visible que no funciona sin JS y acopla el marcado del botón a la configuración de Shiki.

### D2. Un transformer mínimo solo para propagar el meta `copy`
El meta de un bloque (` ```text copy `) lo ve Shiki en build, pero no llega al HTML. Un transformer en `astro.config.mjs` lee el meta y añade `data-copy` al `pre`. No renderiza nada: solo traslada un dato que el script ya sabe leer. Alternativa descartada: marcar los bloques con un componente MDX propio. Obliga a reescribir los bloques y se separa de la sintaxis Markdown del resto.

### D3. Elegibilidad por lista de exclusión (`text`, `txt`), no por lista de inclusión
Es elegible todo bloque cuyo lenguaje no sea `text` ni `txt`, más los que lleven `data-copy`. Con una lista de inclusión, un lenguaje nuevo (`yaml`, `sql`) se quedaría sin botón en silencio. Con la de exclusión lo tiene sin tocar nada. El lenguaje se lee del atributo `data-language` del `pre`.

### D4. Contenedor propio para el botón, no un hijo del `pre`
El `pre` hace scroll horizontal; un botón posicionado dentro se desplazaría con el contenido. El script envuelve cada `pre` elegible en un contenedor con `position: relative` y coloca el botón en la esquina superior derecha del contenedor. Siempre visible, sin depender de `:hover` (en táctil no existe). En los bloques de varias líneas el `pre` reserva una franja superior (`padding-top`) para que el botón no pise ninguna línea: sin ella, la comprobación con rangos de texto detectó código bajo el botón en 4 de 8 bloques de un post.

### D5. Texto copiado con `textContent` del `code`
Se copia `code.textContent`, que es el texto del bloque sin las etiquetas de resaltado y respeta saltos de línea y sangrías. No se transforma nada. El caso del prefijo `$ ` se resuelve en el contenido: los 4 comandos afectados pasan a `bash` y pierden el prefijo (ver tareas).

### D6. Evento `copy_code` con el mismo camino que `share`
`dataLayer.push(['event', 'copy_code', { content_type: 'blog_post', item_id: <postId>, code_language: <lenguaje> }])`, solo si `writeText` resuelve. El lenguaje permite saber qué tipo de bloques se copian sin enviar el código. El identificador del post debe estar disponible en la página para el script: se pasa por un atributo `data-post-id` en el contenedor del contenido, como hace `ShareButton`. Sin dependencias nuevas ni tracker adicional.

### D7. Sin acceso al portapapeles, sin botón
Si `navigator.clipboard` no existe (contexto no seguro, navegador antiguo), el script no inyecta ningún botón. Es coherente con `ShareButton`, que devuelve `false` en ese caso, y evita un control que siempre falla.

### D8. Retoque de contenido dentro del mismo change
Para que la regla D3 funcione sin casos especiales en el código, se retocan bloques de 3 posts ya publicados. Cuatro bloques mezclan un comando con su salida (líneas JSON, TSV y un `(salida: 0)`): copiarlos enteros pegaría la salida en la terminal. Cada uno se separa en dos bloques: el comando en `bash`, sin `$ `, y la salida en `text`. Además, 2 prompts de una línea (`golden-sets…`) pasan a `text copy`. Se descarta marcar con `copy` la descripción de herramienta de `delegar-no-es-paralelizar` (L90): contiene un `…` que elide líneas y copiarla daría un texto truncado. Solo cambia la etiqueta del lenguaje, el prefijo `$ ` y la separación; el texto y el estado de publicación de los posts no cambian. Alternativa descartada: `text copy` para los 4 comandos, porque copia también la salida.

### D9. Variante compacta en columna propia para bloques de una línea
De los 115 bloques con botón hoy, 27 tienen una sola línea (25 `bash`, 2 `ts`), con una anchura mediana de 89 caracteres y un máximo de 272. Un botón superpuesto en la esquina taparía el final del comando o la zona de scroll. Para esos bloques el contenedor pasa a `display: flex`: el `pre` ocupa la columna flexible (`min-width: 0`, conserva su `overflow-x: auto`) y el botón, solo con icono y `aria-label="Copiar código"`, ocupa una columna fija a la derecha. Al copiar, el icono cambia a una marca y la región `aria-live` anuncia «Copiado». La variante se decide en el script contando las líneas (`.line` de Shiki) del bloque, sin meta ni cambios en los posts. Umbral: exactamente una línea; los 6 bloques de dos líneas mantienen el overlay, porque el umbral simple pesa más que ese caso menor. Alternativa descartada: overlay para todos los bloques; con líneas largas tapa texto. Alternativa descartada: cabecera con barra para todos los bloques; añade altura y ruido visual a bloques que hoy son compactos.

### D10. Corregir los errores de `astro check` preexistentes dentro del change
`astro check` daba 10 errores en `main` antes de este change, y la tarea 4.1 exige 0. Decisión del autor: corregirlos aquí en vez de aceptarlos o moverlos a otro change. Arreglos mínimos y sin cambio de salida: `BlogCategory` en vez de `string` en las props de `BlogPreview`; `btoa` en vez de `Buffer` en `Contact` (el email es ASCII, el resultado es idéntico) para no añadir `@types/node`; un filtro con guarda de tipo en `skills/[slug]`; y `seriesData!` en `blog/[slug]`, igual que el `currentSeriesId!` de la misma línea. Se comprueba comparando `dist/` antes y después.

## Risks / Trade-offs

- [El atributo `data-language` no existe o tiene otro nombre en la salida de Astro 7.3.1] → verificarlo en el HTML de `dist/` antes de escribir el script; si falta, el transformer de D2 lo añade también.
- [Cambiar `text` a `bash` altera el resaltado de 4 bloques, y separar comando y salida añade 4 bloques, en posts publicados] → es un cambio visual menor y aceptado por el autor; se comprueba visualmente cada bloque tras el retoque.
- [Un bloque `text` o `txt` que sí conviene copiar queda sin botón por olvido] → los 3 casos conocidos están marcados con `copy`; quedan 3 bloques `text`/`txt` sin clasificar, que se revisan en la primera tarea de contenido antes de tocar nada.
- [Guía de contenido futura: se escribe un comando con `$ ` en un bloque copiable] → el prefijo se copiaría. La regla queda en la spec («Contenido copiado igual al texto visible del bloque») y en `tasks.md` como comprobación; no se añade lógica de limpieza.
- [Los bloques de `/lab` y `/como-se-hace` quedan sin botón y el sitio parece inconsistente] → decisión explícita del autor; ver Non-Goals.

## Migration Plan

1. Rama `feat/add-code-copy-button` desde `main` actualizada.
2. Retoque de los bloques de contenido (commit propio, independiente del código).
3. Transformer, script y estilos (commit propio).
4. Verificación local en `npm run build` y en el navegador, con el evento observado en `dataLayer`.
5. Rollback: `git revert` de cada commit; no hay migración de datos.
