# Design

## Context

Ver proposal.md (Why). Estado actual, observado en el código:

- `src/components/Experience.astro` implementa su ilustración dentro del propio componente: `.exp-hero` (`position: relative; overflow: hidden; isolation: isolate`) con un `<svg class="exp-art">` absoluto a todo el hero y `z-index: -1`, `aria-hidden="true"` y `focusable="false"`, y un velo `::after` con dos degradados (`90deg` para dejar libre la izquierda, donde va el texto, y `180deg` para fundir con el fondo). En móvil (≤ 700 px) el velo pasa a un único degradado vertical al 78 %.
- Los colores del SVG de `experience` son hex fijos: el cian `#00BDD4` del acento y los cuatro de dominio `#61DAFB`, `#F6AD55`, `#FC8181`, `#A78BFA`. El fondo es `--color-bg: #08080f`.
- `src/pages/blog/index.astro` tiene `.blog-header` con `position: relative; z-index: 3; text-align: center`. El `z-index: 3` es necesario: el desplegable de tags vive en ese contexto y debe quedar sobre los badges de las tarjetas (`z-index: 2`). Un `overflow: hidden` en `.blog-header` recortaría ese desplegable.
- La página de serie (`/blog/series/[id].astro`) tiene su propia cabecera y no usa `.blog-header`.

## Goals / Non-Goals

**Goals:**
- Una ilustración de la misma familia que la de `experience`, con concepto propio del blog.
- Texto centrado legible sin bajar su contraste actual.
- Cero coste de red y de JavaScript.

**Non-Goals:**
- Extraer un componente de hero común con `experience`. Las dos páginas tienen composiciones opuestas (texto a la izquierda frente a texto centrado) y el velo es distinto.
- Animación.
- Ilustrar la página de serie o los artículos.

## Decisions

### D1. Concepto: «de la voz al texto»
Encaja con el titular «Ideas en voz alta» y con lo que hace el blog (convertir opinión en artículos). Composición, en un `viewBox` de `0 0 1440 520`:

- **Fondo:** la misma cuadrícula de puntos que `experience` (patrón de 28 px, `#8B8BB8` al 35 %) y un resplandor cian radial.
- **Flanco izquierdo, la voz:** una onda de unas 28 barras verticales de altura variable, centradas en una línea horizontal, en cian con degradado a transparente hacia el centro. Desde su origen salen cuatro o cinco arcos concéntricos, con la misma receta de anillos de `experience` (trazo cian y opacidad decreciente de .5 a .08).
- **Flanco derecho, el texto:** tres tarjetas de artículo desplazadas (rectángulos de esquinas redondeadas, trazo `#8B8BB8` al 25 %, la misma idea que las tres tarjetas de `experience`), la delantera rellena con `#14142b`. Dentro, líneas de texto como barras redondeadas, una con un bloque de código (barras en los tonos de dominio) y un cursor cian al final.
- **Flanco izquierdo bajo la onda, el hilo de la serie:** una línea fina punteada con cuatro nodos (círculos con relleno `#0b0b1a` y trazo blanco, como las estaciones de `experience`) que aluden a las partes encadenadas de una serie. Se colocó en el flanco y no en el centro porque, al implementarlo, los nodos centrales caían detrás del titular y de los chips de filtro.
- **Tonos:** cian de acento y los cuatro de dominio de `experience`, para que las dos cabeceras sean de la misma familia. No se añade ningún color nuevo.

*Alternativas descartadas:*
- **Cubo/capas de contexto o bucle de agente:** representan el tema de la serie del harness, que es una parte del blog y no todo el blog.
- **Plano de metro:** ya es la identidad de `experience`; repetirlo confundiría las dos secciones.
- **Un cuaderno o una pluma:** cliché, y no usa el lenguaje técnico del sitio.

### D2. SVG inline en un componente nuevo, sin imagen en `public/`
Se crea `src/components/BlogHeaderArt.astro` con el SVG dentro, igual que `experience` lo tiene inline.

*Justificación frente a la regla de imágenes del proyecto:* la regla pide WebP o AVIF optimizados para las imágenes públicas. Un SVG vectorial inline de unos pocos KB no es una imagen raster, no se descarga aparte (va en el HTML) y no pasa por `astro:assets`. Un archivo en `public/` añadiría una petición y se perdería el CSS compartido. Se comprueba el peso del HTML antes y después (T3.3).

*Alternativa descartada:* WebP generado. Pesa más que el SVG, no escala a ningún ancho y no admite que el velo y los colores se ajusten por CSS.

### D3. Capa propia con `overflow: hidden`, sin tocar `.blog-header`
La ilustración vive en un contenedor `.blog-hero-art` absoluto, con `inset: 0`, `overflow: hidden`, `pointer-events: none` y `z-index: -1`, hijo de `.blog-header`. `.blog-header` mantiene `position: relative; z-index: 3` y no recibe `overflow`. Así el recorte afecta solo a la ilustración y el desplegable de tags sigue por encima de las tarjetas, sin recortarse.

Hace falta que `.blog-header` cree contexto de apilamiento para que el `z-index: -1` de la capa quede dentro de la cabecera y no detrás del fondo de la página. Ya lo crea: tiene `position: relative` y `z-index: 3`. Se añade `isolation: isolate` solo si la comprobación visual (T3.2) lo requiere.

El contenido de `.blog-header` (el `.container`) pasa a `position: relative; z-index: 1` si hace falta para quedar sobre el velo.

*Alternativa descartada:* poner el SVG como `background-image` de `.blog-header`. No permite el velo en dos capas ni ajustar la composición por ancho.

### D4. Velo simétrico para texto centrado
`experience` oscurece de izquierda a derecha porque su texto está a la izquierda. Aquí el texto está en el centro, así que el velo es un degradado radial elíptico: `radial-gradient(ellipse 55% 85% at 50% 45%, var(--color-bg) 0%, color-mix(in srgb, var(--color-bg) 80%, transparent) 55%, transparent 100%)`, más un degradado vertical que funde la parte inferior con el fondo de la página (`transparent 60%` a `var(--color-bg) 100%`), igual que en `experience`.

Con solo los flancos visibles, la ilustración no compite con el texto en ningún ancho.

*Alternativa descartada:* bajar la opacidad de todo el SVG. Aplana las dos mitades y deja la cabecera apagada, y no garantiza el contraste en el centro.

### D5. Adaptación a móvil
`preserveAspectRatio="xMidYMid slice"`: el SVG rellena la cabecera, que en móvil es mucho más estrecha que alta, y recorta los lados. Eso deja el centro del dibujo (el hilo de nodos), que el velo atenúa. Por eso:

- En ≤ 700 px el velo pasa a ser un degradado vertical al 78 % de `--color-bg`, como en `experience`, y la capa baja su `opacity` a .55.
- La composición sitúa la onda y las tarjetas lo bastante cerca del centro como para que parte siga viéndose en móvil; si en la comprobación visual (T3.2) no se aprecian, se ajustan sus posiciones x.

### D6. Estático, accesible y sin movimiento
El SVG no tiene animación, así que no hace falta `prefers-reduced-motion`. Lleva `aria-hidden="true"` y `focusable="false"`, y sus identificadores internos (`<pattern>`, `<radialGradient>`, `<linearGradient>`) llevan el prefijo `blog-` para no chocar con los `exp-` en caso de que ambas ilustraciones convivan en un mismo documento.

## Risks / Trade-offs

- **[Texto centrado menos legible sobre el dibujo]** → el velo radial (D4) y la comprobación del contraste del subtítulo (`--color-text-muted: #6b6b90`, el elemento más débil) sobre el punto más claro del dibujo, en escritorio y en móvil (T3.2).
- **[Recorte del desplegable de tags]** → la capa con `overflow: hidden` es hermana del contenido y no se aplica a `.blog-header` (D3). Se prueba abriendo el selector (T3.2).
- **[Desbordamiento horizontal en 320 px]** → el SVG es absoluto con `overflow: hidden` en su capa; se comprueba en 320 px (T3.2).
- **[Peso en el HTML]** → el SVG inline suma unos pocos KB a un `/blog` que ya es estático; se mide (T3.3) y, si pasa de ~8 KB, se simplifican las barras de la onda con un `<pattern>` o `<use>`.
- **[Dos ilustraciones con código duplicado]** → asumido: son distintas y pequeñas; extraer un componente común sería una abstracción prematura (Non-Goals).
- **[Gusto]** → el concepto es una propuesta. Si no convence, la alternativa más cercana, a un coste de rehacer el SVG, es otra de las descartadas en D1.

## Migration Plan

Un único commit con el componente y el cambio en `index.astro`. Reversión con `git revert`; no hay datos ni dependencias que deshacer.
