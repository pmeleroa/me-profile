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

- Un único YAML del que salen el plano, el detalle, las cifras del titular, las cotas, los dominios y la formación complementaria de cada rol, y el texto de la estación final, sin duplicar hechos a mano.
- Separar contenido de estilo: el YAML no decide grosores ni estados, y de la vía solo dice qué textura lleva cada sector.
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
  - { id: consultoria, label: Consultoría, texture: rayada }
  - { id: retail,      label: Cliente final, texture: lisa }

domains:
  - { id: TE, name: Tecnología, color: "#61DAFB", from: accenture-2004 }
  - { id: PR, name: Procesos, color: "#F6AD55", from: carrefour-2018 }
  - { id: PE, name: Personas, color: "#FC8181", from: carrefour-2008 }
  - { id: IA, name: Inteligencia artificial, color: "#A78BFA", from: el-corte-ingles-2023 }

formation:
  - { id: upm-ingenieria-2004, kind: titulacion, title: Ingeniería Técnica en Informática de Sistemas, org: UPM, date: { year: 2004 } }
  - { id: upm-master-2010,     kind: titulacion, title: Máster en Dirección de Sistemas de Información y Comunicación, org: UPM, date: { year: 2010 } }

roles:
  - { id: accenture-2004, title: Programador Senior, org: Accenture, start: { year: 2004 }, sector: consultoria }
  # ... los 8 roles, en orden
  - { id: knowmad-mood-2026, title: Principal Architect, org: Knowmad Mood, start: { year: 2026, month: 8 }, sector: consultoria, current: true }

training:                          # formación complementaria; el rol se calcula por fecha (D9)
  - { title: Kraken Hunter, org: Sysdig, kind: certificacion, date: { year: 2024, month: 1 } }
  - { title: Reactive Architecture Foundations, org: Lightbend, kind: curso, date: { year: 2019 }, hours: 8, role: el-corte-ingles-2019 }
  # ... un elemento por curso o certificación

final:
  title: ¿Hablamos?
  cta: { label: Escríbeme, href: /contacto }
```

Campos comunes de las paradas: `text?` (texto plano; una línea en blanco separa párrafos; vacío significa «Pendiente») y `tags?` (lista de cadenas).

Ids (anclas):

- Formación: `upm-ingenieria-2004` y `upm-master-2010`.
- Roles: `accenture-2004`, `capgemini-2006`, `carrefour-2008`, `carrefour-2018`, `el-corte-ingles-2019`, `el-corte-ingles-2023`, `nfq-2026` y `knowmad-mood-2026`.

**Qué va en el YAML y qué no:**

| En el YAML | En el componente y el CSS |
|---|---|
| Textos de la sección, paradas, dominios, sectores y estación final | Composición, carriles, grosores, estados de línea y forma del tubo de formación |
| Color de cada dominio (hex validado) | Cómo se dibuja cada textura de la vía: el YAML solo dice `rayada` o `lisa` |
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
- los ids son únicos entre las dos listas;
- cada elemento de `training` cae dentro de un único rol, o indica `role` con un rol que existe y cuyo periodo contiene su fecha (D9);
- ningún elemento de `training` es anterior al inicio del primer rol.

Cada error nombra la ruta del dato. Así un YAML inválido no llega publicado.

Una función pura calcula a partir del documento:

- **Filas:** une `formation` y `roles` y las ordena por fecha (año, y mes si lo hay). Si hay empate, la formación va primero. Así quedan Ingeniería 2004 antes de Accenture 2004 y el Máster 2010 entre Carrefour 2008 y Carrefour 2018.
- **Titular:** años = año en curso del build menos el año del primer rol; estaciones = número de roles.
- **Cotas, solo entre roles consecutivos:** la diferencia se calcula siempre en meses, tomando enero cuando un rol no tiene mes; menos de 12 meses se escribe en meses y desde 12 se redondea al medio año más cercano («1 año y medio»). El rol `current` no lleva cota: ya lo marca «Estoy aquí». La cota más larga va en negrita, como el «10 AÑOS» del PDF. Una fila de formación intermedia no parte el tramo: la cota va en la fila del rol del que sale.
- **Por rol:** los dominios en foco (`idx(from) <= idx(rol) < idx(until)`, contando solo roles) y su formación complementaria (D9), en orden cronológico.
- **Estado de cada carril en cada fila:** `off`, `focus`, `baggage` o `service`.

Los dominios de los datos actuales no tienen `until`, así que todos los roles desde Accenture 2004 tienen al menos uno en foco. Si un rol futuro no tuviera ninguno, su detalle omite la fila de dominios en lugar de inventar uno.

### D3. Vía dibujada por fila, en carriles fijos

El plano es la propia `<ol>` de paradas. Cada `<li>` es una rejilla de dos columnas:

- **Columna de vía, de ancho fijo:** 6 carriles, en este orden: formación (F), carrera (V), TE, PR, PE e IA. Cada carril pinta su tramo en esa fila con elementos decorativos (`aria-hidden`) de alto completo y una clase por estado. Una línea sin parada en esa fila la atraviesa. Una parada de formación pinta su anillo en F, y un rol, el suyo en V.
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
| Carrera, consultoría | Gruesa (≈6 px) en `--color-text`, rayada en diagonal |
| Carrera, cliente final | Gruesa (≈6 px) en `--color-text`, lisa. Se distingue por la textura y no por el tono porque el contraste entre dos grises no se leía, y se evita un color de sector que se confunda con los de los dominios |
| Carrera tras la estación actual | Gruesa discontinua en `--color-text` |
| Dominio `focus` | Gruesa (≈6 px), color pleno |
| Dominio `baggage` | Fina (≈2 px), color al ≈35–40 % de opacidad, hasta la estación actual |
| Dominio `service` | Gruesa discontinua, de la estación actual a la final |

Colores de dominio, definidos en el YAML: TE `#61DAFB`, PR `#F6AD55`, PE `#FC8181` e IA `#A78BFA`, los mismos que las categorías de skills del site. El texto de los marcadores de abreviatura usa, para cada color, el que más contraste dé, oscuro (`#08080f`) o blanco, porque ninguno sirve para todos. Se verifica ≥4.5:1 en el apply.

La formación se distingue por su forma de tubo, no por el color. El estado `baggage` (hoy sin uso, porque ningún dominio tiene `until`) tiene poco contraste a propósito. No es la única fuente de la información: el detalle de cada rol nombra en texto sus dominios en foco, y la leyenda los nombra todos.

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
 | <ol> plano: 6 carriles +     | <aside> panel sticky         |
 | contenido   ~45%             |  ~55%    (solo >= ~740px)    |
 +------------------------------+------------------------------+
```

- **Tipografía:** Inter y JetBrains Mono, los tokens del sitio. La organización con la fecha y las cotas van en mono.
- **Texto:** `--color-text` o un token local con ≥4.5:1, nunca `--color-text-muted` (Q03).
- **Carriles:** de ≈15 px, así que la columna de vía mide ≈90 px. A 360–400 px de ancho quedan ≈220–235 px para el texto, y los cargos largos ocupan dos líneas. Está comprobado en el lienzo de opciones.
- **Sin botones de acción:** el único enlace de contacto es el título «¿Hablamos?» de la estación final; no hay botón de LinkedIn en la página.

### D7. Metadatos de la página y «Sobre mí»

- `pageSections.experience` se queda con el título «Pablo Melero Alonso - Experiencia». La descripción pasa a hablar de la trayectoria real. Su redacción final la confirma el autor en el apply.
- En `about.ts`, «cerca de veinte años» pasa a «más de veinte años».

### D8. Sin dependencias nuevas

Solo Astro (colecciones de contenido con YAML, ya en uso), CSS y un script inline del componente. No hay plugin de YAML, ni librerías de grafos o animación, ni imágenes: no aplica la regla de assets optimizados.

### D9. Formación complementaria dentro de los roles

Cursos y certificaciones van en una lista propia, `training`, y no en `formation`. Cada elemento lleva `title`, `org`, `kind` (`certificacion` o `curso`), `date` (año y mes opcional) y, opcionalmente, `hours` (entero positivo) y `role` (id de un rol). La línea de formación queda para las titulaciones.

**Asignación al rol, calculada en la función pura de D2:**

- El periodo de un rol va desde su inicio hasta el inicio del rol siguiente; el del rol `current` no tiene fin.
- Un elemento con año y mes es un punto en el tiempo y cae en el rol cuyo periodo lo contiene.
- Un elemento con solo el año ocupa el año entero. Si todo el año cae en un único rol, se asigna a ese rol. Si el año cruza el inicio de otro rol, el elemento es ambiguo y el build falla, salvo que el autor indique `role` o el mes.
- Con `role`, el schema comprueba que el rol existe y que su periodo se solapa con la fecha del elemento.
- Un elemento anterior al primer rol es un error: va en `formation`.
- Dentro de cada rol, los elementos se ordenan por fecha y, si empatan, por el orden del YAML.

**Detalle:** tras las etiquetas del rol, un `<details>` con `<summary>` «Formación en esta etapa (N)» y una lista con título, emisor, fecha (en mono, como la organización de las paradas), tipo y horas si las hay. Va abierto (`open`) con tres elementos o menos y plegado con más. Es un control nativo: funciona sin JavaScript (Q01) y se copia tal cual al panel de escritorio con `cloneNode`.

La formación complementaria no crea filas ni carriles, no cuenta en el titular y no toca cotas ni dominios.

*Alternativas consideradas:*

- **Como paradas de `formation`:** son 46 elementos; el plano multiplicaría su alto por cinco y los roles quedarían diluidos. Se descarta.
- **Dentro de `tags` del rol:** no hace falta tocar el schema, pero mezcla etiquetas con títulos largos (14 chips en Carrefour 2008) y pierde emisor, fecha y horas. Se descarta.
- **Una lista `training` dentro de cada rol:** obliga a decidir el rol a mano en los 46 elementos y no detecta un curso fuera de su periodo. Se prefiere calcularlo, igual que los dominios en foco.

## Risks / Trade-offs

- **[Las cifras del titular se calculan en build]** Si no se despliega en enero, el titular sigue con el año anterior. → Se acepta: el sitio se publica con frecuencia y la cifra nunca es mayor que la real.
- **[Siete carriles en móvil]** El texto queda en ≈220 px a 360 px de ancho. → Los cargos pasan a dos líneas, que las filas absorben. Se verifica a 360 px sin scroll horizontal (Q02).
- **[El YAML admite colores de dominio arbitrarios]** Un color nuevo podría no tener contraste suficiente. → El texto del marcador elige oscuro o blanco según el contraste. El schema solo acepta hex, y el contraste del color se revisa al añadir un dominio.
- **[El dibujo por filas es menos fiel que el PDF]** Las curvas del PDF se convierten en conectores rectos con codo. → Es el precio de no desalinearse. Se revisa en el navegador frente al PDF y al lienzo de opciones.
- **[Detalle más alto que la pantalla en escritorio]** → El panel tiene `max-height` y scroll propio.
- **[Rol sin dominio en foco]** Hoy no ocurre, pero si un dominio futuro lo provocara, puede parecer un fallo. → El detalle omite la fila.
- **[Textos pendientes en el lanzamiento]** → Es preferible a inventar. El autor decide en el apply si publica con «Pendiente».
- **[Rama `feat/experience-skill-mapping`]** Solo tiene el andamiaje de un change, sin contenido. → Si se retoma, tiene que partir de la colección `experience` de este change.
- **[Roles con mucha formación]** Carrefour 2008 acumula 14 elementos y El Corte Inglés 2019, 13 o más. → El bloque va plegado con más de tres elementos, y el panel de escritorio ya tiene `max-height` y scroll propio.
- **[Fechas ambiguas]** 17 elementos solo tienen año y caen en un año con cambio de rol (2004, 2018 y 2019). → El build falla hasta que el autor indique su `role` o su mes: no se asigna nada por suposición.
- **[Rendimiento (Q05)]** No hay imágenes y el script es mínimo, así que no se espera regresión. → Medir Lighthouse móvil en el apply.

## Migration Plan

1. Integrar en `main` con `experience: true`. El despliegue es el habitual del sitio.
2. Reversión: `git revert` de los commits del change. Para retirar la página sin revertir basta con `experience: false`, y el enlace desaparece de la cabecera y del footer.
3. Tras archivar, la entrada de trabajo futuro de `openspec/config.yaml` sobre el puntero de ratón menciona el brillo de `Experience.astro`, que este change elimina. Actualizarla queda como seguimiento del flujo, fuera del código del change.

## Open Questions

- Resuelto: el autor aportó el nombre del Máster («Máster en Dirección de Sistemas de Información y Comunicación») y el título «Ingeniería Técnica en Informática de Sistemas», ya en el YAML.
- Los textos y etiquetas de cada parada, y la redacción final de la descripción de la página (D7).
- El rol de los 17 elementos de formación complementaria con fecha ambigua (D9). Confirmado por el autor:
  - 2004: Programación en C y Java (Coritel) y Programación en J2EE y Oracle 9i (INEM), en `accenture-2004`.
  - 2018: los 8 del año, en `carrefour-2018`.
  - 2019: Neo4j Basics, Neo4j Administration y Data Science with Neo4j, en `el-corte-ingles-2019`; Apache Kafka (LinkedIn Learning) y los 3 de Lightbend (Reactive Architecture Foundations, Principles of Reactive Architecture y Reactive Architecture: Advanced), en `carrefour-2018`.

## Ilustración de cabecera

La cabecera lleva de fondo una ilustración SVG generada e incrustada en el componente (sin archivo en `public/`, por lo que no aplica la regla de imágenes optimizadas): un haz de cinco líneas (la ilustración conserva los colores de los cinco dominios anteriores y está pendiente de revisar en código para alinearla con las cuatro líneas actuales), asciende por una cuadrícula de puntos hacia un chip luminoso, con nueve estaciones sobre la línea. Es decorativa (`aria-hidden`), estática (sin animación, compatible con `prefers-reduced-motion`) y un degradado desde `--color-bg` mantiene el contraste AA del título, la introducción y la leyenda; en móvil el velo es uniforme.
