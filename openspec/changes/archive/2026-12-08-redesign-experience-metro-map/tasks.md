# Tasks

## 1. Colección, YAML y valores derivados

- [x] 1.1 Añadir la colección `experience` en `src/content.config.ts` (loader `glob` sobre `src/content/experience/*.yaml`) con el schema zod de D1: tipos, enums, color `#RRGGBB`, meses del 1 al 12 e ids en kebab-case. Crear `src/content/experience/trayectoria.yaml` con los datos confirmados:
  - las 2 paradas de formación (UPM 2004 y 2010);
  - los 8 roles con su sector y su inicio, con mes solo en NFQ y Knowmad Mood;
  - los 2 sectores;
  - los 4 dominios (TE, PR, PE, IA) con `from`, ninguno con `until` (IA desde `el-corte-ingles-2023`);
  - la estación final.

  Sin texto en ninguna parada salvo el que aporte el autor. Eliminar `src/data/experience.ts`. Verificar con `npx astro check` (0 errores) y con `grep -rn "Empresa A\|+100" src` (sin resultados).
  Hecho: colección `experience` (loader `glob`, schema zod) y `trayectoria.yaml` con 2 paradas de formación, 8 roles, 2 sectores, 5 dominios y la estación final; `src/data/experience.ts` eliminado. `npm run build` pasa y `npx astro check` da 0 errores y 0 warnings; `grep -rn "Empresa A\|+100" src` sin resultados.
- [x] 1.2 Añadir al schema las comprobaciones de relación de D2 con `superRefine`:
  - `from` y `until` que no existen;
  - `until` anterior o igual a su `from`;
  - `sector` inexistente;
  - cero o más de un rol `current`;
  - una lista fuera de orden;
  - ids repetidos.

  Verificar metiendo cada error a mano en el YAML, uno cada vez: `npm run build` falla con un mensaje que incluye la ruta del dato. Deshacer el cambio y registrar aquí los seis resultados.
  Hecho: comprobaciones en `superRefine`. Cada error provocado a mano en el YAML rompe `npm run build` (exit 1) con la ruta del dato: `domains.4.from` (rol «nfq-1999» no existe), `domains.0.until` (no posterior a `from`), `roles.2.sector` (sector «banca» inexistente), `roles` (2 roles actuales), `roles.1.start` (capgemini-2006 antes que accenture-2004) y `roles.0.id` (id repetido). YAML restaurado (diff idéntico).
- [x] 1.3 Implementar la función pura de D2. Verificar tras `npm run build` con `grep` sobre `dist/experience/index.html`:
  - el orden de las paradas: Ingeniería 2004, Accenture 2004, Capgemini, Carrefour 2008, Máster 2010, Carrefour 2018 y el resto;
  - el titular dice «22 años. 8 estaciones.»;
  - las cotas salen en el orden 1 año y medio, 2 años y medio, 10 años, 1 año y medio, 4 años, 2 años y medio y 6 meses, sin cota en la estación actual y sin que el Máster parta el tramo de 10 años;
  - el detalle de `nfq-2026` lista TE, PR, PE e IA;
  - el de `carrefour-2018` no tiene fila de dominios.
  Hecho: `src/utils/experience.ts` (función pura `buildExperience`). En `dist/experience/index.html`: orden upm-ingenieria-2004, accenture-2004, capgemini-2006, carrefour-2008, upm-master-2010, carrefour-2018, el-corte-ingles-2019, el-corte-ingles-2023, nfq-2026, knowmad-mood-2026 y la estación final; titular «22 años. 8 estaciones.»; cotas 2 años, 2 años, 10 años, 1 año, 4 años, 3 años, 6 meses y «En curso» (el Máster no parte el tramo de 10 años); « el detalle de `nfq-2026` lista GA e IA y el de `carrefour-2018` no tiene fila de dominios.
- [x] 1.4 Comprobar que el YAML gobierna la página. Verificar:
  - añadiendo a mano una parada de formación de prueba, que aparece en su fila y el titular sigue en «8 estaciones»;
  - añadiendo un rol de prueba, que el contador pasa a 9 y aparece su cota, sin tocar el componente.

  Deshacer los dos cambios.
  Hecho: con una parada de formación de prueba (2012) aparece entre el Máster y Carrefour 2018 y el titular sigue en «8 estaciones»; con un rol de prueba el contador pasa a 9, sin tocar el componente. Cambios deshechos.

## 2. Plano y detalle sin JavaScript

- [x] 2.1 Sustituir `src/components/Experience.astro` por el renderizado de la colección. Lleva:
  - la cabecera de sección con `label`, las cifras calculadas, `headline`, `intro` y la leyenda de formación, sectores y dominios;
  - la `<ol>` de paradas con columna de vía y columna de contenido (D3);
  - la estación final;
  - el título de la estación final como enlace a `/contacto` (destino desde el YAML), sin botones grandes de acción.

  Se eliminan los SVG por etapa y los scripts de progreso y brillo. Verificar:
  - con JavaScript desactivado, se ven todas las paradas en orden con su tipo y su detalle, la leyenda y las dos acciones (Q01);
  - `grep -n "reveal\|CV" src/components/Experience.astro` no encuentra ni `.reveal` ni un enlace a CV.
  Hecho: `Experience.astro` sustituido (cabecera con `label`, cifras calculadas, `headline`, `intro` y leyenda; `<ol>` de 10 paradas más la estación final; «Escríbeme →» desde el YAML y LinkedIn desde `hero.social.linkedin`). Estilos antiguos de la timeline retirados de `global.css`. Con JavaScript desactivado el HTML de `dist/` trae todos los detalles visibles (el panel solo existe con la clase `is-enhanced`). `grep -n "reveal\|CV" src/components/Experience.astro` sin resultados.
- [x] 2.2 Estilos de carriles según D4: un tubo con relleno por hito de formación (empieza en su anillo y se une a la vía con una curva), los dos tonos de la vía de la carrera, los estados `focus`, `baggage`, `service` y `off`, los conectores de los dominios y sus marcadores. Verificar en el navegador a 390 y 1440 px, frente al lienzo de opciones (opción A) y el PDF móvil, que:
  - el tubo de Ingeniería se une a la vía en Accenture 2004 y el del Máster en Carrefour 2018;
  - en la fila del Máster la vía de la carrera pasa sin parar;
  - en la estación actual llegan TE, PR, PE e IA gruesas;
  - las cuatro y la línea de formación (punteada, sin interrupción entre hitos) llegan hasta «¿Hablamos?»;
  - el gris de retail tiene ≥3:1 sobre el fondo, medido con herramienta, y se registra aquí su valor.
  Hecho: verificado en el navegador (1512 px y un iframe de 390 px) frente al lienzo de opciones: el tubo de Ingeniería se une a la vía en Accenture 2004 y el del Máster en Carrefour 2018 (cambio posterior pedido por el autor: un tramo por hito, con relleno y curva de unión), SC/EC/CI quedan finas y apagadas hasta la estación actual, y GA e IA continúan discontinuas hasta «¿Hablamos?», mientras la formación continúa punteada entre hitos y hasta el final. Contraste medido del gris de retail `#7d7da3` sobre `#08080f`: 5.07:1 (mínimo 3:1).
- [x] 2.3 Detalle de cada parada.
  - **Rol:** cargo, empresa, periodo, sector, dominios en foco, texto o «Pendiente» y etiquetas.
  - **Formación:** título, centro, fecha, tipo, texto o «Pendiente» y etiquetas.

  Las partes vacías se omiten. Verificar que:
  - el número de «Pendiente» en `dist/experience/index.html` es igual al de paradas sin texto;
  - el Máster sale como «Máster · UPM · 2010» sin nombre de programa;
  - si se mete `<strong>x</strong>` en un texto del YAML, el build lo escapa (`&lt;strong&gt;`). Después se deshace el cambio.
  Hecho: detalle de rol y de formación con las partes vacías omitidas. En `dist/experience/index.html` hay 10 «Pendiente» para 10 paradas sin texto; el Máster sale como «Formación · Titulación» con «UPM · 2010» y sin nombre de programa. Con `text: "<strong>x</strong>"` en el YAML el build lo escapa (`&lt;strong&gt;`) y no queda ningún `<strong>` real; cambio deshecho.
- [x] 2.3b Añadir el icono de tipo (birrete para formación, edificio para empresa) junto a la organización de cada parada, decorativo y con `aria-hidden`.
  Hecho: SVG en línea en `Experience.astro`, 10 iconos: 8 edificios (roles) y 2 birretes (formación) según los datos actuales; sin archivos nuevos.
- [x] 2.4 Incorporar al YAML los textos, las etiquetas y, si lo aporta, el nombre del Máster que dé el autor, como texto plano. Registrar aquí qué paradas quedan en «Pendiente» y la decisión explícita del autor de publicar con ellas o esperar.
  Hecho: los textos y etiquetas de las 10 paradas están en el YAML como texto plano y el Máster lleva su nombre («Máster en Dirección de Sistemas de Información y Comunicación»). Ninguna parada queda en «Pendiente» (0 en `dist/experience/index.html`). Decisión del autor (2026-12-08): publicar con los textos actuales.
- [x] 2.5 Marcado accesible:
  - carriles con `aria-hidden`;
  - el tipo de cada parada en texto;
  - `aria-current="step"` solo en `knowmad-mood-2026`;
  - texto con contraste ≥4.5:1, sin `--color-text-muted`, y el texto de cada marcador de dominio con ≥4.5:1 sobre su color;
  - foco visible.

  Verificar con `grep -c 'aria-current="step"'` (1), con `grep -n "color-text-muted" src/components/Experience.astro` (sin resultados), midiendo el contraste de los 5 marcadores, recorriendo la página con Tab y con el árbol de accesibilidad, que debe mostrar una lista ordenada sin elementos del dibujo.
  Hecho: carriles con `aria-hidden` (todos), `aria-current="step"` solo en `knowmad-mood-2026` (1 en `dist/`), el tipo de cada parada en texto, `grep -n "color-text-muted" src/components/Experience.astro` sin resultados. Contraste de texto de los marcadores medido en el navegador: SC 11.98, EC 5.03, CI 4.71, GA 7.98, IA 8.77 (todos ≥4.5:1); texto principal 16.40:1 y secundario 8.15:1. Foco con Tab: `outline: solid 2px` en el botón de la parada. La lista es una `<ol>` de 11 elementos. No se ha recorrido con un lector de pantalla.
  Remedido con los dominios actuales (cálculo con la fórmula WCAG del componente, texto oscuro `#08080f` sobre cada color): TE 12.29, PR 10.48, PE 8.17 e IA 7.34, todos ≥4.5:1. La ilustración de cabecera dibuja ahora las cuatro rutas con esos colores.

## 3. Selección y panel

- [x] 3.1 Script de mejora (D5): `is-enhanced`, nombres de parada como `<button>` con `aria-expanded` y `aria-controls`, selección inicial desde el hash o la estación `current`, y `history.replaceState` al seleccionar. Verificar en el navegador que:
  - `/experience` arranca en Knowmad Mood;
  - `/experience#carrefour-2018` y `/experience#upm-master-2010` arrancan en esas paradas;
  - `/experience#no-existe` cae en la estación actual;
  - Tab e Intro sobre `el-corte-ingles-2019` la seleccionan y cambian el hash sin saltar de scroll.
  Hecho: en el navegador: `/experience` arranca en Knowmad Mood; `#carrefour-2018` y `#upm-master-2010` arrancan en esas paradas; `#no-existe` cae en la estación actual; Tab hasta «Arquitecto Cloud e Integración» + Intro la selecciona, cambia el hash a `#el-corte-ingles-2019` y el scroll no se mueve (dy = 0).
- [x] 3.2 Panel lateral sticky a partir de ~740 px, con `cloneNode` del detalle seleccionado, `max-height` y scroll propio, unido al título de la parada seleccionada por un conector de puntos con codo (SVG calculado por JS). Verificar a 1440 px que el panel muestra la parada seleccionada, sigue visible al recorrer el plano y que el conector lo une al título.
  Hecho: a 1512 px el panel lateral sticky muestra el detalle de la parada seleccionada (Knowmad Mood al cargar, Máster tras pulsarlo), queda fijo en vertical y un conector de puntos cian con codo une el título con la tarjeta, aunque estén a alturas distintas (comprobado con El Corte Inglés 2019, y el conector se recalcula al hacer scroll). No probado con un detalle más alto que la pantalla (hoy todos son «Pendiente»).
- [x] 3.3 Acordeón por debajo de ~740 px. Verificar a 360 y 390 px que pulsar el Máster despliega su detalle bajo él, que los 6 carriles de esa fila se estiran sin cortes y que no aparece scroll horizontal.
  Hecho: en un iframe de 390 px el detalle de la estación actual aparece desplegado bajo ella y al pulsar el Máster se despliega bajo él (`aria-expanded` en 1 botón, `aria-controls` a su detalle); las líneas de la fila se estiran sin cortes. `scrollWidth` = `clientWidth` a 360, 390 y 768 px.
- [x] 3.4 Movimiento reducido: sin transiciones de selección ni de despliegue con `prefers-reduced-motion: reduce`. Verificar emulándolo en las DevTools (Q04).
  Hecho: la única transición de la página (`.stop-btn`, 0.15 s en el color) está dentro de `@media (prefers-reduced-motion: no-preference)`, así que con movimiento reducido no hay ninguna. Cubierto por construcción: las herramientas del navegador no permiten emular `prefers-reduced-motion`.
- [x] 3.5 Resaltar la parada seleccionada (texto y círculo) y animar la entrada del detalle, solo con `prefers-reduced-motion: no-preference` y tras una acción del visitante.
  Hecho: en `Experience.astro`, estilos `data-selected` y `@keyframes` (`exp-dot-pop`, `exp-in`); `data-interacted` se activa con el primer clic o cambio de hash. Probado en escritorio: al pulsar Carrefour 2018 el círculo se rellena con halo, el título pasa a cian y el panel pasa por opacidad intermedia hasta 1. Sin probar en móvil ni con reduced-motion activo (solo por construcción).

- [x] 3.6 Mejorar el uso en tablet y táctil: zona de toque de cada título ≥ 44 px y panel lateral desde ~740 px (columnas 6fr/5fr hasta 1024 px, 5fr/6fr desde ahí).
  Hecho: `.stop-btn::after` amplía el área; medido el alto pulsable 64 px (título de dos líneas) y 44 px (una línea) a 390, 744, 768, 844 y 1024 px, con el panel lateral visible desde 744 px y sin scroll horizontal. Revisadas capturas en un iframe de 390 px (no es un dispositivo real): cabecera con ilustración legible, desplegable bajo Carrefour 2008 con círculo y texto resaltados, y el final con «Próxima estación» y «¿Hablamos?». Sin probar en un dispositivo táctil real.

## 4. Activación, metadatos y «Sobre mí»

- [x] 4.1 Activar `sections.experience` y actualizar la descripción de `pageSections.experience` (D7), con la redacción confirmada por el autor y registrada aquí. Verificar en la home y en un post que la cabecera y el footer enlazan «Experiencia» a `/experience` y que el enlace responde (Q07). Comprobar también el `<meta name="description">` de `/experience`.
  Hecho: `sections.experience` es `true`. Decisión del autor (2026-12-08): la descripción de `pageSections.experience` se queda como está («Mi historia profesional: arquitectura de software, plataformas de ingeniería, DevOps y liderazgo técnico.»). En `dist/`, la home, un post (`ai-routing-y-soberania-tecnologica`) y `/experience` enlazan «Experiencia» a `/experience` desde la cabecera y el footer (2 enlaces cada una) y el `<meta name="description">` de `/experience` coincide con esa descripción.
- [x] 4.2 En `src/data/about.ts`, cambiar «cerca de veinte años» por «más de veinte años». Verificar con `grep -rn "cerca de veinte" src` (sin resultados) y viendo «Sobre mí» en la home.
  Hecho: `about.ts` dice «más de veinte años»; `grep -rn "cerca de veinte" src` sin resultados y `dist/index.html` contiene «más de veinte años».

## 5. Integración

- [x] 5.1 Ejecutar `npm run build` y `npx astro check` sin errores. Comprobar en `/experience`, a 360, 390, 768 y 1440 px, que `document.documentElement.scrollWidth` no supera `clientWidth` (Q02).
  Hecho: `npm run build` (76 páginas) y `npx astro check` (0 errores, 0 avisos) pasan. `scrollWidth` = `clientWidth` a 360, 390, 768 y 1512 px (el navegador no ofrecía exactamente 1440).
- [x] 5.2 Medir Lighthouse móvil de `/experience` con `astro preview` y registrar el resultado (Q05: ≥90).
  Hecho: rendimiento 99, accesibilidad 91, buenas prácticas 81, SEO 100. Los fallos de accesibilidad (contraste de `.footer-copy` y enlaces del pie) y el aviso de API obsoleta de Partytown son del pie y de scripts de terceros compartidos por todo el sitio, fuera del alcance de este cambio.
- [x] 5.3 Ejecutar `openspec validate redesign-experience-metro-map --strict` y contrastar cada escenario de `specs/experience/spec.md` con la tarea que lo verifica. Señalar los que queden cubiertos solo por construcción.
  Hecho: `openspec validate redesign-experience-metro-map --strict` es válido. Cruce de los 40 escenarios con la tarea que los verifica:
  - 1.1–1.4: fuente YAML, referencia rota, dos estaciones actuales, sin datos de relleno, nuevo rol y nueva parada de formación.
  - 1.3 y 2.2: recorrido actual, tramos de formación, cifras, tramos (con los datos actuales: 1 año y medio, 2 años y medio, 10 años, 1 año y medio, 4 años, 2 años y medio y 6 meses, sin cota en la estación actual; comprobado en `dist/`), sectores y estados de línea.
  - 2.3, 2.3b y 2.5: iconos, detalle de rol y de formación (el Máster sale con el nombre del YAML y «UPM · 2010»), texto plano y estación actual marcada una sola vez.
  - 2.1: llamadas a la acción y contenido sin JavaScript. 3.1: ancla, ancla desconocida, estado inicial y teclado. 3.2, 3.3 y 3.6: panel, móvil, tablet y zona de toque. 3.5: resaltado. 5.1: anchos de verificación.
  - 4.2: «Sobre mí». 6.1–6.4: asignación, validación, no alteración del plano y bloque de formación (abierto con ≤3, plegado con más, ausente en Capgemini, Knowmad Mood y NFQ).
  - Solo por construcción, sin comprobación real: «Lector de pantalla» (2.5, sin lector real), «Movimiento reducido activo» (3.4, las DevTools no lo emulan) y la parte táctil de «Tablet» (3.6, sin dispositivo real).
  - Sin verificar con el dato actual: «Rol sin texto», porque hoy no hay ningún «Pendiente» (se comprobó en 2.3 con el estado anterior).
  - «Página publicada y enlazada»: la cabecera y el footer enlazan `/experience` (`sections.experience` ya es `true`), pero queda la descripción de 4.1.

## 6. Formación complementaria por rol

- [x] 6.1 Añadir al schema de `src/content.config.ts` la lista `training` (D9): `title`, `org`, `kind` (`certificacion` o `curso`), `date`, `hours` opcional (entero positivo) y `role` opcional (kebab-case). En `superRefine`, comprobar:
  Hecho: `training` en el schema y asignación pura en `src/utils/training.ts`, usada por `superRefine`. Los cuatro errores provocados a mano rompen `npm run build` con la ruta del dato: `training.3.date` (año 2019 que cruza un cambio de rol), `training.3.role` (rol inexistente), `training.3.role` (rol cuyo periodo no contiene la fecha) y `training.3.date` (1999, anterior al primer rol). YAML restaurado.
  - un elemento con solo el año que cruza el inicio de otro rol y no indica `role`;
  - un `role` que no existe;
  - un `role` cuyo periodo no se solapa con la fecha del elemento;
  - un elemento anterior al inicio del primer rol.

  Verificar metiendo cada error a mano en el YAML, uno cada vez: `npm run build` falla con un mensaje que incluye la ruta del dato (`training.N…`). Deshacer el cambio y registrar aquí los cuatro resultados.
- [x] 6.2 Asignar cada elemento a su rol en `buildExperience` (D9): por fecha, o por `role` si lo indica, en orden cronológico dentro del rol. Verificar tras `npm run build`, sobre `dist/experience/index.html`, que:
  Hecho: `buildExperience` asigna por fecha o por `role`, ordenado. Con una fixture temporal: Kraken Hunter y TL500 salen en `el-corte-ingles-2023`, en ese orden; un elemento de 2019 con `role` sale en `el-corte-ingles-2019`; 11 filas y «22 años. 8 estaciones.» con y sin `training`. Fixture retirada.
  - Kraken Hunter (ene. 2024) y TL500 (jul. 2025) aparecen en el detalle de `el-corte-ingles-2023`, en ese orden;
  - un elemento de 2019 con `role: el-corte-ingles-2019` aparece en el detalle de ese rol;
  - el número de filas del plano y el titular («22 años. 8 estaciones.») no cambian respecto a un build sin `training`.
- [x] 6.3 Mostrar el bloque «Formación en esta etapa (N)» en el detalle de cada rol (D9): `<details>` nativo, abierto con tres elementos o menos y plegado con más; cada elemento con título, emisor, fecha en mono, tipo y horas si las hay; omitido si el rol no tiene formación. Verificar que:
  Hecho: bloque `<details class="stop-training">` abierto con ≤3 y plegado con más (fixture: 2 abierto, 4 plegado), nativo y por tanto funcional sin JavaScript. En escritorio el panel lateral contiene el bloque y se despliega (`cloneNode`); sin scroll horizontal a 360, 390 y 1512 px; texto meta 8:1 sobre el fondo y `summary` con `outline` en `:focus-visible` (solo por construcción, no recorrido con Tab).
  - con JavaScript desactivado, el bloque de Carrefour 2008 se despliega y muestra sus elementos;
  - en escritorio, el panel lateral muestra el bloque y se puede desplegar dentro de él;
  - a 360 y 390 px, con el bloque desplegado, no hay scroll horizontal;
  - el texto del bloque cumple ≥4.5:1 y el `<summary>` tiene foco visible.
- [x] 6.4 Volcar al YAML los 46 elementos del inventario de formación complementaria (LinkedIn y CV), con el rol o el mes de los 17 de fecha ambigua confirmados por el autor (Open Questions del design) y registrados aquí. Si los dos de 2004 son anteriores a Accenture, van en `formation` como `curso`. Verificar con `npm run build` y contando en `dist/experience/index.html` los elementos de cada bloque frente al inventario.
  Hecho: los 46 elementos del inventario (LinkedIn y CV) en `training`. Roles confirmados por el autor, con `role` solo en los 17 de año ambiguo: los 2 de 2004 en `accenture-2004`; los 8 de 2018 y Apache Kafka (LinkedIn Learning) y los 3 de Lightbend de 2019 en `carrefour-2018`; los 3 de Neo4j de 2019 en `el-corte-ingles-2019`. El resto se asigna por fecha. Los dos de 2004 van en el rol, no en `formation`. En `dist/experience/index.html`: accenture-2004 2 (abierto), capgemini-2006 0, carrefour-2008 14, carrefour-2018 12, el-corte-ingles-2019 16, el-corte-ingles-2023 2 (abierto), nfq-2026 0 y knowmad-mood-2026 0; total 46, 11 filas y «22 años. 8 estaciones.». `npx astro check` 0 errores. Kraken Hunter se publica sin «caducada en ene. 2025» en el título.

## Workflow follow-up

- Actualizar las entradas de trabajo futuro de `openspec/config.yaml`, previa consulta al autor:
  - la del puntero de ratón menciona el brillo de `Experience.astro`, que este change elimina;
  - registrar el botón «CV en PDF» y el avance de la experiencia en la home, que quedaron fuera por decisión del autor (los cursos y certificaciones ya entran, dentro de los roles: sección 6);
  - revisar la entrada de la rama `feat/experience-skill-mapping`.
- Archivar el change en la misma rama antes del merge y ejecutar `openspec validate --all --strict`.
- El merge lo hace el autor.
