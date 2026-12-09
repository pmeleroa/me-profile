## Why

En un Samsung S25 los colores de `/experience` no coinciden con los de escritorio y el plano se vuelve difícil de leer: las líneas de dominio (TE, PR, PE, IA) y las texturas de sector dejan de distinguirse como en el diseño. El sitio es oscuro de forma fija y no declara `color-scheme` (ni en CSS ni en `<meta>`), así que un navegador móvil con modo oscuro forzado o «oscurecimiento automático de webs» (Samsung Internet, Chrome Android) puede reinterpretar los colores. Una captura del S25 lo confirma: las insignias de dominio, que deberían ser claras con texto oscuro, salen con fondo oscuro y texto claro, y las líneas se ven apagadas (lo que hace un oscurecimiento algorítmico). Falta confirmar que `color-scheme` lo evita en ese navegador.

## What Changes

- Declarar que el sitio es oscuro de forma nativa (`color-scheme: dark` en `:root` y `<meta name="color-scheme">` en `Layout.astro`), para que el navegador no lo oscurezca, invierta ni reajuste por su cuenta.
- Revisar en `Experience.astro` los colores que dependen de la plataforma y no de un valor fijo (`color-mix`, `opacity` sobre la línea de equipaje, texturas `repeating-linear-gradient` de 2 px) y fijar los que se vean distintos en móvil.
- Verificar el resultado con la emulación de modo oscuro forzado y de pantalla de alta densidad, y dejar registrado en las tareas qué se pudo comprobar y qué solo en el dispositivo del autor.
- Sin cambios en el YAML, en los datos ni en la paleta de dominios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `experience`: nuevo requisito de colores consistentes entre escritorio y móvil, incluso con modo oscuro forzado del navegador.

## Impact

- Código: `src/layouts/Layout.astro` (meta `color-scheme`), `src/styles/global.css` (`color-scheme` en `:root`), `src/components/Experience.astro` (ajustes puntuales de color si la verificación los exige).
- Efecto en el resto del sitio: el `color-scheme: dark` afecta a controles nativos y barras de scroll de todas las páginas; es el comportamiento deseado en un sitio oscuro, pero hay que revisar visualmente la cabecera, el blog y los formularios.
- No cambia el contrato de publicación del blog ni ninguna colección de contenido. Sin dependencias nuevas.
