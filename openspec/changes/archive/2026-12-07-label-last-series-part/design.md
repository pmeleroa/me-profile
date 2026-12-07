# Design

## Context

La serie se define en `src/content/series/<id>.yaml` (schema `series` en `src/content.config.ts`) y cada post declara `series: {id, part}`. `src/utils/series.ts` ya concentra la lógica de series (`getPublishedSeriesParts`, `buildSeriesOutline`, `validateSeriesIntegrity`) y la página `/blog/[slug]` llama a `validateSeriesIntegrity` durante la generación. El antetítulo vive en `src/pages/blog/[slug].astro` y el bloque de navegación en `src/components/SeriesNav.astro`, que solo se muestra con 2 o más partes publicadas. No hay framework de pruebas: `npm run build` es el control. Motivación y alcance: ver proposal.md; requisitos: ver specs/blog/spec.md.

## Goals / Non-Goals

**Goals:**
- Una única fuente de verdad sobre qué parte es «la última»: el yaml de la serie.
- Que el helper decida «última parte» una sola vez y lo consuman antetítulo y navegación, sin duplicar la regla.
- Fallar en el build ante una serie `complete` incoherente, en vez de publicar una etiqueta falsa.

**Non-Goals:**
- Etiquetar la página `/blog/series/<id>` o los datos estructurados `CreativeWorkSeries`.
- Mostrar el total de partes en ningún sitio.
- Tocar el contrato de publicación (`draft`).
- Cambiar imágenes, dependencias, scripts o comandos de terminal para el lector.

## Decisions

**1. `complete` en el registro de series, no en el post ni derivado de `parts`.**
`complete: z.boolean().default(false)` en el schema de `series`. «La serie está terminada» es un hecho de la serie. Alternativas descartadas: derivar de `part === parts.length` convertiría la hoja de ruta orientativa en un compromiso y la etiqueta de la parte 9 cambiaría de significado al añadir una parte; una marca `series.last` en el post duplicaría la decisión y permitiría dos «últimas».

**2. Helpers únicos en `src/utils/series.ts`.**
`isLastSeriesPart(seriesEntry, part)` devuelve `true` si la serie es `complete` y `part === parts.length`. `isLastPartPost(post)` lo resuelve para un post cualquiera (lee la serie con `getEntry`), pensado para las tarjetas. Para una serie cerrada, la validación del punto 3 garantiza que la última posición de la hoja de ruta es también la parte publicada más alta, así que no hace falta pasar la lista de partes publicadas; así sirve igual en el listado, la portada y la página del post. Alternativa descartada: calcular «la más alta publicada» en cada vista, que obligaría a cada llamador a cargar todos los posts.

**3. Validación en `validateSeriesIntegrity`.**
Para cada serie con `complete: true`: error si no tiene partes publicadas, o si `max(part publicado) !== parts.length`. Mismo patrón y mismo formato de error que las comprobaciones actuales (agrega en `errors` y lanza una sola vez). Consecuencia deliberada: no se puede activar `complete: true` mientras la parte final siga en borrador. El flag y la publicación de la última parte viajan en el mismo commit.

**4. Un componente de etiqueta compartido: `LastPartLabel.astro`.**
Una etiqueta (label) con el texto «Última parte», relleno sólido de `--color-accent` y texto en `--color-bg` (contraste calculado 8,77:1). El badge «Serie» usa acento sobre fondo tenue; el relleno sólido hace que esta destaque sin depender de un icono. Un único componente evita que antetítulo y navegación diverjan. En el antetítulo va tras el `span` «Parte N», dentro del mismo `<p>` flex con `flex-wrap`, así que en móvil baja de línea sin desbordar. Alternativa descartada: ampliar el texto «Parte N · Última parte», que no destaca y no es una etiqueta.

**5. Navegación: la misma etiqueta en el hueco del paso «siguiente».**
Dentro de `.series-nav-steps`, cuando `isLast`, se renderiza `<p class="series-nav-end"><LastPartLabel /></p>`. Es texto estático, sin enlace ni `role`, y funciona sin JavaScript. No cambia la condición `showSeriesNav` (2 o más partes publicadas). Se sustituye la frase «Esta es la última parte de la serie» por la etiqueta: repetir «última parte» en una frase junto a la etiqueta sería redundante.

**6. Activación.**
`complete: true` en `src/content/series/asistente-codigo-local.yaml`, con la parte 9 ya publicada y las 9 entradas de `parts`.

**7. Tarjetas: la etiqueta junto al badge «Serie».**
`BlogCard` recibe `isLastPart` y agrupa el badge «Serie» y `LastPartLabel` en un contenedor (`.blog-card-badges`) en la esquina superior izquierda de la imagen. El grupo usa `align-items: stretch` y la etiqueta adopta la tipografía y el relleno del badge, de modo que ambos miden lo mismo y quedan alineados (el badge es más alto por su emoji y su borde). El grupo no captura clics (`pointer-events: none`) y solo el enlace «Serie» los recupera, así que la etiqueta deja pasar el clic a la tarjeta. Se descartó la esquina superior derecha: en la tarjeta destacada la imagen va a la izquierda y la etiqueta caía sobre la fecha. Los tres llamadores (`/blog`, `BlogPreview`, relacionados de `[slug]`) calculan la bandera con `isLastPartPost`. La etiqueta queda fuera del enlace de la tarjeta porque éste usa `aria-label`, que ocultaría su contenido a tecnología de asistencia.

## Risks / Trade-offs

- [Olvidar `complete: true` al publicar la última parte de una serie futura] → No rompe nada (la serie se ve como abierta); queda cubierto por la lista de comprobación de publicación del post.
- [Añadir una parte a una serie ya `complete`] → El build falla porque `parts.length` y la parte más alta dejan de coincidir o porque la parte nueva queda por encima de `parts.length` (ya detectado hoy); hay que quitar `complete` primero. Es el comportamiento buscado: reabrir una serie es una decisión explícita.
- [Etiqueta repetida en tres sitios (antetítulo, navegación, tarjetas)] → Un único componente `LastPartLabel` y un único helper evitan que diverjan.
- [Sin framework de pruebas] → Verificación por build y por inspección del HTML generado (ver tasks.md); no se añade dependencia para esto.
