# Tasks

## 1. Componente de la ilustración

- [x] 1.1 Crear `src/components/BlogHeaderArt.astro` con el SVG inline de D1 (`viewBox="0 0 1440 520"`, `preserveAspectRatio="xMidYMid slice"`, `aria-hidden="true"`, `focusable="false"`): cuadrícula de puntos, resplandor cian, onda de voz con anillos a la izquierda, tarjetas de artículo con líneas, bloque de código y cursor a la derecha, y el hilo con cuatro nodos entre las dos. Solo colores de la paleta (cian de acento y los cuatro de dominio) e identificadores con prefijo `blog-`. Verificar con `npx astro check` (0 errores) y con `grep -c 'id="blog-' src/components/BlogHeaderArt.astro` (todos los ids con prefijo, ninguno `exp-`).

## 2. Integración en la cabecera

- [x] 2.1 En `src/pages/blog/index.astro`, incluir `<BlogHeaderArt />` dentro de `.blog-header`, envuelto en una capa `.blog-hero-art` con `position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: -1` (D3). No añadir `overflow` a `.blog-header` y mantener su `z-index: 3`. Verificar con `grep -n "overflow" src/pages/blog/index.astro`: el único `overflow: hidden` nuevo está en la capa, no en `.blog-header`.
- [x] 2.2 Añadir el velo de D4 (radial elíptico más degradado vertical inferior) como `::after` de la capa y su variante de ≤ 700 px de D5 (degradado vertical al 78 %, `opacity` de la capa a .55). Subir el contenido (`.container`) sobre el velo con `position: relative; z-index: 1` si hace falta. Verificar con `npm run build` (pasa) y `grep -c "blog-hero-art" dist/blog/index.html` (≥ 1).

## 3. Comprobación visual y de comportamiento

- [x] 3.1 Comprobar que las otras páginas del blog no cambian. Verificar con `grep -c "blog-hero-art" dist/blog/series/*/index.html dist/blog/*/index.html`: 0 en todas.
- [x] 3.2 Con `npm run dev` y un navegador, revisar `/blog` en 1440, 768, 390 y 320 px de ancho. Verificar cada punto y anotar el resultado: la ilustración se ve en los flancos y atenuada tras el texto; el subtítulo se lee igual que antes; sin barra de scroll horizontal; el selector de tags se abre sin recortarse y queda sobre las tarjetas; los chips de tipo y de tags se pulsan; con JavaScript desactivado la ilustración sigue; el lector de pantalla no la anuncia (el SVG tiene `aria-hidden`). Si algún ancho no cuaja, ajustar posiciones del SVG o el velo (D5).
- [x] 3.3 Medir el peso de la ilustración. Verificar con `wc -c src/components/BlogHeaderArt.astro` y comparando el tamaño de `dist/blog/index.html` antes y después: el SVG añade menos de ~8 KB; si no, simplificar con `<use>` o `<pattern>` (Risks).
- [x] 3.4 Ejecutar `npm run build`, `npx astro check` y `openspec validate add-blog-header-illustration --strict`. Verificar que los tres terminan con éxito y 0 errores.

## Workflow follow-up

- Rama `feat/add-blog-header-illustration` desde `main` actualizada; una PR; el merge lo hace el autor.
- Sincronizar el delta de `blog`, archivar el change en la misma rama y ejecutar `openspec validate --all --strict`.
