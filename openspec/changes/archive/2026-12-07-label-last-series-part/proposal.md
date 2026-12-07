# Proposal

## Why

Las partes de una serie se presentan hoy todas igual: el lector de la última parte no tiene ninguna señal de que la serie termina ahí y, al ver que falta el enlace «Parte siguiente», puede pensar que falta contenido. El sitio tampoco sabe cuál es la última parte: la lista `parts` del registro de series es una hoja de ruta orientativa y la parte publicada más alta no equivale a «serie terminada». Ahora que «Asistente de código local» llega a la parte 9 (la 1.0), hace falta una forma explícita de cerrar una serie y de comunicarlo al lector.

## What Changes

- El registro de series admite un campo opcional `complete` (booleano, `false` por defecto) que declara que la serie está cerrada.
- Cuando la serie es `complete`, la parte publicada con el número más alto se considera «la última parte».
- Las tarjetas de esa parte (listado de `/blog`, sección «Últimas ideas» de la portada y artículos relacionados) muestran la misma etiqueta «Última parte» junto al badge «Serie».
- El antetítulo de serie de esa parte añade, tras «Parte N», una etiqueta (label) «Última parte» con relleno sólido de acento para que destaque, sin mostrar el total de partes.
- En el bloque de navegación de esa parte, donde no hay «Parte siguiente», se muestra esa misma etiqueta «Última parte».
- La generación del sitio falla si una serie `complete` tiene su parte publicada más alta distinta del número de partes de su hoja de ruta (`parts`), o si no tiene ninguna parte publicada.
- Se activa `complete: true` en la serie «Asistente de código local» (parte 9 publicada).
- Las series sin `complete`, o con `complete: false`, se renderizan exactamente igual que hoy.
- No cambia el contrato de publicación (`draft`, `status`, `approvedBy`, `approvedAt`): `complete` no decide qué posts se publican ni se lee para ello.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `blog`: se añaden los requisitos «Serie cerrada» (campo `complete`), «Coherencia de una serie cerrada» (validación de build), «Indicación de última parte en el antetítulo», «Etiqueta de última parte en la tarjeta de post» y «Cierre de la serie en el bloque de navegación» (etiqueta «Última parte»). Los requisitos existentes de series no cambian.

## Impact

- Código: `src/content.config.ts` (schema de `series`), `src/utils/series.ts` (helper de última parte y validación), `src/pages/blog/[slug].astro` (antetítulo), `src/components/SeriesNav.astro` y el nuevo `src/components/LastPartLabel.astro` (etiqueta).
- Contenido: `src/content/series/asistente-codigo-local.yaml` (`complete: true`).
- Spec: `openspec/specs/blog/spec.md` vía delta.
- `src/components/BlogCard.astro`, `src/components/BlogPreview.astro` y `src/pages/blog/index.astro` (etiqueta en tarjetas).
- Sin dependencias nuevas; sin cambios en la página de la serie (`/blog/series/<id>`) ni en los datos estructurados.
- Reversión: quitar `complete` del yaml devuelve la presentación anterior; el campo es opcional y no afecta a posts.
