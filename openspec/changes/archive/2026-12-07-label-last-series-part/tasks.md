# Tasks

## 1. Registro de series y validación

- [x] 1.1 Añadir `complete: z.boolean().default(false)` al schema `series` en `src/content.config.ts`; verificar que `npm run build` sigue pasando sin tocar ningún yaml.
- [x] 1.2 Añadir `isLastSeriesPart` a `src/utils/series.ts` y la comprobación de serie `complete` en `validateSeriesIntegrity` (sin partes publicadas, o parte más alta distinta de `parts.length`); verificar con `npm run build` fallando al poner temporalmente `complete: true` en una serie cuya parte final no está publicada, con un error que nombra la serie, la parte más alta y las partes esperadas, y revertir la prueba.

## 2. Presentación

- [x] 2.1 Crear `src/components/LastPartLabel.astro` (label «Última parte», relleno sólido de acento, contraste ≥ 4.5:1) y mostrarlo tras «Parte N» en el antetítulo de `src/pages/blog/[slug].astro` calculando `isLast` una sola vez; verificar con `npm run build` e inspeccionando el HTML de `dist/` de la última parte (con la etiqueta) y de una parte intermedia (sin ella), y que el antetítulo no contiene el total de partes.
- [x] 2.2 Pasar `isLast` a `src/components/SeriesNav.astro` y renderizar `LastPartLabel` en lugar del paso «siguiente», sin enlace; verificar en el HTML de `dist/` que aparece solo en la última parte y que la parte intermedia conserva su enlace «Parte siguiente», y que con `npm run dev` se ve correcto en ancho móvil y escritorio.

## 3. Tarjetas

- [x] 3.1 Añadir `isLastPartPost` a `src/utils/series.ts` y la prop `isLastPart` a `BlogCard`, mostrando `LastPartLabel` junto al badge «Serie»; pasarla desde `/blog`, `BlogPreview` y los relacionados de `[slug]`; verificar en el HTML de `dist/` que solo las tarjetas de la parte 9 la llevan (`/blog` y portada) y, con una captura, que en la tarjeta destacada no tapa la fecha y que las demás tarjetas no cambian.

## 4. Contenido y cierre

- [x] 4.1 Activar `complete: true` en `src/content/series/asistente-codigo-local.yaml`; verificar con `npm run build` y revisando en `dist/` que solo la parte 9 muestra «Última parte» y el texto de cierre, y que las partes 1 a 8 y las demás páginas no cambian.
- [x] 4.2 Verificar que no hay regresiones: `npx astro check` da los mismos 10 errores que main (ninguno nuevo), `openspec validate label-last-series-part --strict` pasa, y en el HTML generado el label «Última parte» es texto visible, sin enlace ni `aria-hidden`, fuera del enlace de la tarjeta, con contraste de 8,77:1. La prueba con un lector de pantalla real no se ha realizado.

## Workflow follow-up

- Abrir la PR en borrador desde `feat/label-last-series-part` y revisar alcance.
- Sincronizar los deltas y archivar el cambio en la misma rama antes del merge; ejecutar `openspec validate --all --strict`.
