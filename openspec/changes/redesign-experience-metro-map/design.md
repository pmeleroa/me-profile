# Design

## Context

- La ruta `/experience` ya existe: la genera `src/pages/[section].astro` a partir de `pageSections`, con `Experience.astro` como componente. Está desactivada (`sections.experience: false`). Al activarla, `Header.astro` y `Footer.astro` la enlazan solos, porque ya filtran `pageSections` por `enabled`.
- `Experience.astro` (23 KB) dibuja una timeline de tarjetas con SVG decorativos escritos a mano por etapa, más un script de progreso con el scroll y otro de brillo bajo el ratón. Sus datos (`src/data/experience.ts`) son de relleno. Se eliminan los dos; no se reaprovecha nada.
- El sitio ya carga YAML con colecciones de contenido: `series` usa `glob` sobre `src/content/series/*.yaml` con schema zod (`src/content.config.ts`). No hace falta un plugin de YAML.
- Hay deuda conocida a nivel de sitio que afecta a esta página si se usa lo existente sin más:
  - `.reveal` deja el contenido en `opacity: 0` sin JavaScript y no respeta el movimiento reducido (Q01, Q04).
  - `--color-text-muted` da 3.93:1 sobre el fondo, por debajo de AA para texto (Q03).
- **Referencias visuales:**
  - los dos PDF del autor («CV · Plano de red», versiones móvil y escritorio);
  - el lienzo de comparación de opciones de formación, en el que el autor eligió la opción A (formación como línea propia).

  Este diseño parte de la versión vertical y la adapta al sistema de diseño del sitio.

## Goals / Non-Goals

**Goals:**

- Un único YAML del que salen el plano, el detalle, las cifras del titular, las cotas, los dominios de cada rol y el texto de la estación final, sin duplicar hechos a mano.
- Separar contenido de estilo: el YAML no decide grosores, tonos de vía ni estados.
- Una composición vertical única para todos los anchos. Solo cambia dónde se muestra el detalle.
- HTML completo y legible sin JavaScript. El script solo añade la selección.

**Non-Goals:**

- Corregir `.reveal` ni `--color-text-muted` para todo el sitio: esta página simplemente no los usa para su contenido.
- Dibujar a escala temporal. El plano es esquemático, como el de Harry Beck, y las cotas dan la duración.
- Animaciones decorativas: ni progreso con el scroll ni brillo.
- Editar el contenido fuera del repositorio: no hay CMS ni carga en tiempo de ejecución, la página se regenera en cada build.

## Decisions

### D1. Una colección `experience` con un único documento YAML

Se añade en `src/content.config.ts` una colección `experience` (`glob` sobre `src/content/experience/*.yaml`) con un solo documento, `trayectoria.yaml`, que el componente lee con `getEntry('experience', 'trayectoria')`. Forma del documento:

```yaml
label: Línea Pablo Melero
headline: Una sola línea.          # cierre del titular; las cifras se calculan
intro: Cada estación es un rol. Cada línea de color, un dominio que recogí por el camino y que sigue viajando conmigo.

sectors:                           # solo sectores de la carrera
  - { id: consultoria, label: Consultoría, tone: claro }
  - { id: retail,      label: Cliente Final, tone: medio }

domains:
  - { id: SC, name: Supply Chain, color: "#F5C200", from: accenture-2004, until: carrefour-2008 }
  - { id: EC, name: eCommerce,    color: "#D42060", from: carrefour-2008, until: carrefour-2018 }
  - { id: CI, name: Cloud e Integración, color: "#8B5CF6", from: el-corte-ingles-2019, until: el-corte-ingles-2023 }
  - { id: GA, name: Gobierno de arquitectura, color: "#5CB845", from: el-corte-ingles-2023 }
  - { id: IA, name: IA aplicada,  color: "#00BDD4", from: nfq-2026 }

formation:
  - { id: upm-ingenieria-2004, kind: titulacion, title: Ingeniería en Informática de Sistemas, org: UPM, date: { year: 2004 } }
  - { id: upm-master-2010,     kind: titulacion, title: Máster, org: UPM, date: { year: 2010 } }

roles:
  - { id: accenture-2004, title: Programador Senior, org: Accenture, start: { year: 2004 }, sector: consultoria }
  # ... los 8 roles, en orden
  - { id: knowmad-mood-2026, title: Principal Architect, org: Knowmad Mood, start: { year: 2026, month: 8 }, sector: consultoria, current: true }

final:
  title: ¿Hablamos?
  cta: { label: Escríbeme, href: /contacto }
```

Campos comunes de las paradas: `text?` (texto plano; vacío significa «Pendiente») y `tags?` (lista de cadenas).

Ids (anclas):

- Formación: `upm-ingenieria-2004` y `upm-master-2010`.
- Roles: `accenture-2004`, `capgemini-2006`, `carrefour-2008`, `carrefour-2018`, `el-corte-ingles-2019`, `el-corte-ingles-2023`, `nfq-2026` y `knowmad-mood-2026`.

**Qué va en el YAML y qué no:**

| En el YAML | En el componente y el CSS |
|---|---|
| Textos de la sección, paradas, dominios, sectores y estación final | Composición, carriles, grosores, estados de línea y forma del tubo de formación |
| Color de cada dominio (hex validado) | Los dos tonos de la vía: el YAML solo dice `claro` o `medio` |
| Destino del enlace de la estación final (`final.cta.href`, `/contacto`) | El estilo del enlace dentro de la estación |

`headline` se conserva como «Una sola línea.» aunque haya dos líneas: es la metáfora de una sola red, y el autor puede cambiarla en el YAML sin tocar código.

*Alternativas consideradas:*

- **Módulo TypeScript en `src/data/`:** era la decisión inicial. Se descarta por decisión del autor: quiere que la sección se defina en un recurso YAML.
- **Un YAML por parada:** con documentos separados, zod no puede validar las relaciones entre datos (referencias, una sola estación actual, orden). Con uno solo, todo cabe en el schema.

### D2. Validación en el schema y valores derivados en build

El schema zod valida los tipos y los enums (`kind`, `tone`), los colores como `#RRGGBB`, los meses entre 1 y 12 y los ids en kebab-case. Con `superRefine` valida además las relaciones:

- los `from` y `until` de los dominios apuntan a roles que existen;
- cada `until` es posterior a su `from`;
- cada `sector` de un rol existe en `sectors`;
- hay exactamente un rol `current`;
- los roles y las paradas de formación están en orden cronológico dentro de su lista;
- los ids son únicos entre las dos listas.

Cada error nombra la ruta del dato. Así un YAML inválido no llega publicado.

Una función pura calcula a partir del documento:

- **Filas:** une `formation` y `roles` y las ordena por fecha (año, y mes si lo hay). Si hay empate, la formación va primero. Así quedan Ingeniería 2004 antes de Accenture 2004 y el Máster 2010 entre Carrefour 2008 y Carrefour 2018.
- **Titular:** años = año en curso del build menos el año del primer rol; estaciones = número de roles.
- **Cotas, solo entre roles consecutivos:** meses de diferencia si los dos tienen mes, años de diferencia en otro caso, y menos de 12 meses se escribe en meses. El tramo que sale del rol `current` es «En curso». La cota más larga va en negrita, como el «10 AÑOS» del PDF. Una fila de formación intermedia no parte el tramo: la cota va en la fila del rol del que sale.
- **Por rol:** los dominios en foco (`idx(from) <= idx(rol) < idx(until)`, contando solo roles).
- **Estado de cada carril en cada fila:** `off`, `focus`, `baggage` o `service`.

Con los datos confirmados, el rol de Carrefour España 2018 no tiene ningún dominio en foco: EC termina al llegar a él y CI empieza en 2019. Su detalle omite la fila de dominios en lugar de inventar uno.

### D3. Vía dibujada por fila, en carriles fijos

El plano es la propia `<ol>` de paradas. Cada `<li>` es una rejilla de dos columnas:

- **Columna de vía, de ancho fijo:** 7 carriles, en este orden: formación (F), carrera (V), SC, EC, CI, GA e IA. Cada carril pinta su tramo en esa fila con elementos decorativos (`aria-hidden`) de alto completo y una clase por estado. Una línea sin parada en esa fila la atraviesa. Una parada de formación pinta su anillo en F, y un rol, el suyo en V.
- **Columna de contenido:** el nombre de la parada, su organización y fecha, la cota y el detalle.

Las líneas se estiran con el contenido de la fila. Cuando el acordeón del móvil despliega un detalle, todas las líneas que pasan por esa fila crecen con él sin recalcular coordenadas.

**Ramales:**

- Cada hito de formación es un tramo del carril F: empieza en el anillo de su fila y baja hasta el primer rol posterior, donde una curva blanca lo une a la vía (V). La línea F no se interrumpe: desde el primer hito hasta la estación final, las filas sin hito llevan un trazo punteado (`seg--tube-dotted`), de modo que la formación se lee como algo continuo en el tiempo.
- El tramo se acaba en la fila de unión (`seg--tube-end`) justo antes de la curva, para que el tubo ancho enlace con el trazo de la vía.
- Cada dominio sale de V en su `from`, con un conector de su color y el marcador de su abreviatura sobre el carril.

*Alternativa considerada:* un único SVG con coordenadas calculadas, puesto detrás de la lista. Es más fiel a las curvas del PDF, pero frágil: las alturas reales de las filas dependen del ajuste del texto y del acordeón, y el SVG se desalinea. Se descarta.

### D4. Estilo de las líneas

| Línea y estado | Trazo |
|---|---|
| Formación, sin hito | Línea discontinua de 6 px en `--color-text`, con el mismo patrón que las demás vías discontinuas (6 px de trazo y 5 px de hueco), continua desde el primer hito hasta la estación final |
| Formación, con hito | Un tubo por hito: dos bordes de 2 px en `--color-text` y relleno sólido (`--tube-fill`, ≈10 px de ancho). Empieza en el anillo de la estación del hito y termina en una curva blanca que se une a la vía de la carrera |
| Carrera, consultoría | Gruesa (≈6 px) en `--color-text` (#e8e8f2) |
| Carrera, cliente final | Gruesa en un gris medio local con ≥3:1 sobre el fondo (1.4.11); el valor se fija y se mide en el apply |
| Carrera tras la estación actual | Gruesa discontinua en `--color-text` |
| Dominio `focus` | Gruesa (≈6 px), color pleno |
| Dominio `baggage` | Fina (≈2 px), color al ≈35–40 % de opacidad, hasta la estación actual |
| Dominio `service` | Gruesa discontinua, de la estación actual a la final |

Colores de dominio, definidos en el YAML: SC `#F5C200`, EC `#D42060`, CI `#8B5CF6`, GA `#5CB845` e IA `#00BDD4`, el acento del sitio. El texto de los marcadores de abreviatura usa, para cada color, el que más contraste dé, oscuro (`#08080f`) o blanco, porque ninguno sirve para todos. Se verifica ≥4.5:1 en el apply.

La formación se distingue por su forma de tubo, no por el color. El estado `baggage` tiene poco contraste a propósito. No es la única fuente de la información: el detalle de cada rol nombra en texto sus dominios en foco, y la leyenda los nombra todos.

### D5. Interacción: HTML primero y mejora con un script mínimo

- **Sin JavaScript:** la lista ordenada con todos los detalles visibles (Q01). Cada parada lleva su tipo en texto, «Formación» o el sector del rol.
- **Con JavaScript:** el script marca la sección con `is-enhanced` y convierte el nombre de cada parada en un `<button>` con `aria-expanded` y `aria-controls`.
- **Selección al cargar:** la parada del hash si existe y es válida; si no, el rol `current`. Al seleccionar, el hash se actualiza con `history.replaceState`, sin saltos de scroll.
- **Móvil (< ~740 px):** solo se ve el detalle seleccionado, bajo su parada.
- **Escritorio (≥ ~740 px):** los detalles en línea se ocultan y un `<aside>` sticky (`top: calc(var(--header-height) + 1rem)`, `max-height` con scroll propio), fijo en vertical, muestra una copia (`cloneNode`) del detalle seleccionado. Un SVG superpuesto (calculado por JS al seleccionar, hacer scroll y redimensionar) dibuja un conector de puntos cian con un codo desde el título de la parada hasta la tarjeta, igual que el círculo se une a su título. Es HTML generado en build, así que la copia no introduce marcado ajeno.
- **Paso actual:** la estación `current` lleva siempre `aria-current="step"`.
- **Sin animaciones:** las transiciones se limitan al resaltado y se anulan con `prefers-reduced-motion: reduce` (Q04). No se usa `.reveal`.

*Alternativa considerada:* seleccionar al hacer scroll (scrollytelling). Es vistosa, pero choca con el panel sticky y es difícil de usar con teclado. Se descarta.

### D6. Composición y tipografía

```
 +-------------------------------------------------------------+
 | label (YAML)                                                 |
 | 22 anos. 8 estaciones.          <- calculado                 |
 | headline (YAML)                                              |
 | intro (YAML)        leyenda: formacion, sectores, dominios   |
 +------------------------------+------------------------------+
 | <ol> plano: 7 carriles +     | <aside> panel sticky         |
 | contenido   ~45%             |  ~55%    (solo >= ~740px)    |
 +------------------------------+------------------------------+
```

- **Tipografía:** Inter y JetBrains Mono, los tokens del sitio. La organización con la fecha y las cotas van en mono.
- **Texto:** `--color-text` o un token local con ≥4.5:1, nunca `--color-text-muted` (Q03).
- **Carriles:** de ≈15 px, así que la columna de vía mide ≈113 px. A 360–400 px de ancho quedan ≈220–235 px para el texto, y los cargos largos ocupan dos líneas. Está comprobado en el lienzo de opciones.
- **Sin botones de acción:** el único enlace de contacto es el título «¿Hablamos?» de la estación final; no hay botón de LinkedIn en la página.

### D7. Metadatos de la página y «Sobre mí»

- `pageSections.experience` se queda con el título «Pablo Melero Alonso - Experiencia». La descripción pasa a hablar de la trayectoria real. Su redacción final la confirma el autor en el apply.
- En `about.ts`, «cerca de veinte años» pasa a «más de veinte años».

### D8. Sin dependencias nuevas

Solo Astro (colecciones de contenido con YAML, ya en uso), CSS y un script inline del componente. No hay plugin de YAML, ni librerías de grafos o animación, ni imágenes: no aplica la regla de assets optimizados.

## Risks / Trade-offs

- **[Las cifras del titular se calculan en build]** Si no se despliega en enero, el titular sigue con el año anterior. → Se acepta: el sitio se publica con frecuencia y la cifra nunca es mayor que la real.
- **[Siete carriles en móvil]** El texto queda en ≈220 px a 360 px de ancho. → Los cargos pasan a dos líneas, que las filas absorben. Se verifica a 360 px sin scroll horizontal (Q02).
- **[El YAML admite colores de dominio arbitrarios]** Un color nuevo podría no tener contraste suficiente. → El texto del marcador elige oscuro o blanco según el contraste. El schema solo acepta hex, y el contraste del color se revisa al añadir un dominio.
- **[El dibujo por filas es menos fiel que el PDF]** Las curvas del PDF se convierten en conectores rectos con codo. → Es el precio de no desalinearse. Se revisa en el navegador frente al PDF y al lienzo de opciones.
- **[Detalle más alto que la pantalla en escritorio]** → El panel tiene `max-height` y scroll propio.
- **[Rol sin dominio en foco (Carrefour España 2018)]** Puede parecer un fallo. → Es lo que dicen los datos confirmados. El detalle omite la fila.
- **[Textos pendientes en el lanzamiento]** → Es preferible a inventar. El autor decide en el apply si publica con «Pendiente».
- **[Rama `feat/experience-skill-mapping`]** Solo tiene el andamiaje de un change, sin contenido. → Si se retoma, tiene que partir de la colección `experience` de este change.
- **[Rendimiento (Q05)]** No hay imágenes y el script es mínimo, así que no se espera regresión. → Medir Lighthouse móvil en el apply.

## Migration Plan

1. Integrar en `main` con `experience: true`. El despliegue es el habitual del sitio.
2. Reversión: `git revert` de los commits del change. Para retirar la página sin revertir basta con `experience: false`, y el enlace desaparece de la cabecera y del footer.
3. Tras archivar, la entrada de trabajo futuro de `openspec/config.yaml` sobre el puntero de ratón menciona el brillo de `Experience.astro`, que este change elimina. Actualizarla queda como seguimiento del flujo, fuera del código del change.

## Open Questions

- El nombre exacto del Máster: se publica como «Máster · UPM · 2010» hasta que el autor lo aporte en el YAML.
- El título oficial de la Ingeniería: se toma «Ingeniería en Informática de Sistemas» del PDF del autor, salvo corrección.
- Los textos y etiquetas de cada parada, y la redacción final de la descripción de la página (D7).

## Ilustración de cabecera

La cabecera lleva de fondo una ilustración SVG generada e incrustada en el componente (sin archivo en `public/`, por lo que no aplica la regla de imágenes optimizadas): un haz de cinco líneas, una por dominio, asciende por una cuadrícula de puntos hacia un chip luminoso, con nueve estaciones sobre la línea. Es decorativa (`aria-hidden`), estática (sin animación, compatible con `prefers-reduced-motion`) y un degradado desde `--color-bg` mantiene el contraste AA del título, la introducción y la leyenda; en móvil el velo es uniforme.
