# Proposal

## Why

La cabecera de `/experience` ya tiene una ilustración propia, un SVG de fondo con el lenguaje visual del sitio, y le da identidad a la página. La cabecera de `/blog` es solo texto sobre fondo liso («Blog», «Ideas en voz alta» y el subtítulo), así que las dos secciones principales del sitio no se ven como parte de la misma familia.

## What Changes

- **Ilustración de fondo en la cabecera de `/blog`:** un SVG decorativo detrás de la etiqueta, el titular, el subtítulo y los filtros, con el mismo patrón que `experience` (cuadrícula de puntos, resplandor cian, velo de degradado para que el texto se lea).
- **Concepto: «de la voz al texto»,** tomado del titular «Ideas en voz alta» y de lo que es el blog:
  - a la izquierda, una onda de voz hecha con barras verticales, con anillos que salen de ella como ondas de sonido;
  - a la derecha, el resultado escrito: tarjetas de artículo apiladas con líneas de texto, y una de ellas con un bloque de código y el cursor;
  - entre las dos, una cadena de nodos unidos que alude a las series del blog (varias partes encadenadas);
  - los colores salen de la paleta del sitio: el cian de acento y los cuatro tonos de dominio que ya usa `experience` (azul, naranja, rojo y violeta).
- **Composición para titular centrado:** `experience` tiene el titular a la izquierda y la ilustración a la derecha. Aquí el titular está centrado, así que la ilustración va en los dos flancos y el velo oscurece el centro.
- **Sin cambios de comportamiento:** el filtrado, el listado, el desplegable de tags y las tarjetas no cambian. Tampoco cambia ningún dato.
- **Fuera de alcance:**
  - La cabecera de la página de serie (`/blog/series/<id>`) y la de cada artículo, que no cambian.
  - Ilustrar otras secciones (`lab`, `contacto`, home).
  - Mover o compartir con `experience` el SVG o el velo: cada ilustración sigue siendo de su página.
  - Animación. La ilustración es estática.
  - Cualquier cambio en la colección `blog`: no cambia el contrato de publicación de ningún post (`status`, `approvedBy`, `approvedAt`).

## Capabilities

### New Capabilities

<!-- Ninguna. -->

### Modified Capabilities

- `blog`: se añade un requisito para la ilustración decorativa de la cabecera del listado de `/blog` y su legibilidad, accesibilidad y adaptación.

## Impact

- `src/components/BlogHeaderArt.astro`: nuevo, con el SVG inline. Estático, sin props ni datos.
- `src/pages/blog/index.astro`: la sección `.blog-header` incluye el componente y sus estilos de capa y de velo.
- No hay imágenes nuevas en `public/`, ni dependencias, ni JavaScript, ni cambios en el schema de contenido.
- **Reversión:** `git revert` del commit del change. Quitar el componente devuelve la cabecera actual.
