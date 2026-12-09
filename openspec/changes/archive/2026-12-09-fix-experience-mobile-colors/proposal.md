## Why

En un Samsung S25 los colores de `/experience` no coinciden con los de escritorio y el plano se vuelve difícil de leer: las líneas de dominio (TE, PR, PE, IA) y las texturas de sector dejan de distinguirse como en el diseño. El sitio es oscuro de forma fija y no declara `color-scheme` (ni en CSS ni en `<meta>`), así que un navegador móvil con modo oscuro forzado o «oscurecimiento automático de webs» (Samsung Internet, Chrome Android) puede reinterpretar los colores. Una captura del S25 lo confirma: las insignias de dominio, que deberían ser claras con texto oscuro, salen con fondo oscuro y texto claro, y las líneas se ven apagadas (lo que hace un oscurecimiento algorítmico). Falta confirmar que `color-scheme` lo evita en ese navegador.

## What Changes

- Declarar que el sitio es oscuro de forma nativa (`color-scheme: dark` en `:root` y `<meta name="color-scheme">` en `Layout.astro`), para que el navegador no lo oscurezca, invierta ni reajuste por su cuenta.
- Verificar el resultado en el S25 del autor (Samsung Internet, modo oscuro de webs activado). Los ajustes de color en `Experience.astro` quedan fuera del alcance: no hicieron falta.
- Sin cambios en el YAML, en los datos ni en la paleta de dominios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `experience`: nuevo requisito de colores consistentes entre escritorio y móvil, incluso con modo oscuro forzado del navegador.

## Impact

- Código: `src/layouts/Layout.astro` (meta `color-scheme`), `src/styles/global.css` (`color-scheme` en `:root`).
- Efecto en el resto del sitio: el `color-scheme: dark` afecta a controles nativos y barras de scroll de todas las páginas; es el comportamiento deseado en un sitio oscuro, pero hay que revisar visualmente la cabecera, el blog y los formularios.
- No cambia el contrato de publicación del blog ni ninguna colección de contenido. Sin dependencias nuevas.
