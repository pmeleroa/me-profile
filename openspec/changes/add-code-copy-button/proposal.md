# Proposal

## Why

Los posts técnicos del blog, sobre todo la serie «Asistente de código local», están llenos de comandos y fragmentos de código que el lector quiere ejecutar o adaptar. Hoy tiene que seleccionar a mano cada bloque, con el riesgo de dejarse una línea o arrastrar un prefijo de terminal (`$ `). Un botón de copiar en el bloque quita esa fricción, y un evento de analítica permite saber qué bloques se copian de verdad.

## What Changes

- Los bloques de código de los artículos del blog muestran un botón «Copiar» que copia al portapapeles el texto del bloque, sin HTML ni marcado de resaltado.
- El botón aparece en todos los bloques salvo los de lenguaje `text` y `txt` (salida de terminal, trazas y resultados). Un bloque `text` o `txt` con el meta `copy` sí lo muestra (prompts de texto).
- Los bloques de una sola línea (27 de los 115 con botón) usan una variante compacta: botón de solo icono en una columna propia a la derecha, sin superponerse al texto. Los bloques de varias líneas mantienen el botón con etiqueta en la esquina superior derecha.
- La confirmación del copiado se anuncia a tecnología de asistencia mediante una región `aria-live`, como ya hace el botón de compartir.
- Cada copiado completado registra un evento de analítica `copy_code` con el tipo de contenido, el identificador del artículo y el lenguaje del bloque, sin el código copiado ni datos del visitante.
- Retoque de contenido en 3 posts publicados, para que la regla por lenguaje funcione sin casos especiales:
  - 4 bloques que mezclan un comando con su salida se separan en dos: el comando pasa a `bash` y pierde el prefijo `$ `, y la salida queda en `text` (`guardar-no-es-restaurar`, 2 bloques; `nada-nuevo-todo-a-la-vista`, 2 bloques). Cada uno pasa de 1 bloque a 2.
  - 2 prompts de texto pasan a `text copy` (`golden-sets-y-pipelines-de-evaluacion`).
- Corrección de los 10 errores de tipos que `astro check` ya daba en `main` (`BlogPreview`, `Contact`, `skills/[slug]` y `blog/[slug]`), para que la verificación del change pueda exigir 0 errores. Sin cambio de comportamiento: el HTML generado es idéntico.
- Fuera de alcance: `/lab` y `/como-se-hace`, aunque tengan bloques de código. No cambia el contrato de publicación de ningún post (`status`, `approvedBy`, `approvedAt`): solo se modifica el lenguaje de 6 bloques ya publicados y se separan en dos 4 de ellos, sin tocar su texto ni su estado.

## Capabilities

### New Capabilities

<!-- Ninguna: el comportamiento pertenece a la página de artículo, ya cubierta por `blog`. -->

### Modified Capabilities

- `blog`: nuevos requisitos para el botón de copiar en los bloques de código del artículo, su accesibilidad y su registro de analítica.

## Impact

- `astro.config.mjs`: transformer de Shiki que traslada el meta `copy` a un atributo del bloque.
- `src/pages/blog/[slug].astro`: script cliente que añade el botón y estilos del botón dentro de `.article-content`.
- `src/content/blog/`: 6 bloques editados y 4 bloques de salida nuevos, en 3 posts (`guardar-no-es-restaurar`, `nada-nuevo-todo-a-la-vista` y `golden-sets-y-pipelines-de-evaluacion`).
- `src/components/BlogPreview.astro`, `src/components/Contact.astro` y `src/pages/skills/[slug].astro`: solo tipos (`BlogCategory`, `btoa` en lugar de `Buffer`, filtro con guarda de tipo).
- Sin dependencias nuevas, sin backend y sin tracker adicional: el evento reutiliza el `dataLayer` ya reenviado por Partytown.
- Rollback: `git revert` del commit; el retoque de los bloques de contenido es independiente del código y se revierte igual.
