# Proposal

## Why

El sitio no enseña la trayectoria profesional del autor. La página `/experience` existe, pero está desactivada (`sections.experience: false`) y su contenido es de relleno: empresas «Empresa A…I», periodos de 2006 a 2022 que no son los reales y cifras como «+100 desarrolladores» sin validar. No se puede publicar tal cual.

Este change la sustituye por un plano de red tipo metro con los datos reales:

- cada rol es una estación de la línea de la carrera;
- la formación es una línea continua en el tiempo: cada hito es un tramo con relleno que empieza en su estación y se une a la línea de la carrera, y entre hitos la línea sigue punteada;
- el color de la vía indica el sector;
- cada dominio es una línea que se suma al recorrido.

Los datos viven en un recurso YAML, así que la página se mantiene editando contenido, sin tocar el componente. Un responsable de ingeniería o arquitectura ve de un vistazo dónde ha estado el autor, qué ha estudiado, qué dominios ha acumulado y en cuáles trabaja hoy.

## What Changes

- **BREAKING (contenido):** se eliminan el componente `Experience.astro` actual y el módulo de relleno `src/data/experience.ts`. Ninguno de los dos se publicaba, porque la sección estaba desactivada.
- **Datos en YAML:** nueva colección de contenido `experience` con un único documento, `src/content/experience/trayectoria.yaml`, validado con zod, incluidas las relaciones entre datos (referencias, orden y estación actual). Un YAML inválido rompe el build.
- **Contenido frente a estilo:** el YAML describe la trayectoria (textos, paradas, sectores, dominios y su color, estación final). El componente y el CSS deciden cómo se ve (composición, carriles, grosores, estados y tonos de la vía).
- **Activación:** la página `/experience` se activa con la etiqueta de menú «Experiencia» y queda enlazada desde la cabecera y el footer globales.
- **Cabecera de la sección:** la etiqueta, el titular «N años. M estaciones.» con las dos cifras calculadas a partir de los datos, el cierre del titular, un texto breve y una leyenda.
- **Plano vertical en todos los anchos,** con dos líneas en una sola línea de tiempo:
  - **Formación:** un tubo con relleno por hito, con dos hoy: Ingeniería en Informática de Sistemas (UPM, 2004) y Máster (UPM, 2010). Cada tubo empieza en la estación del hito y termina uniéndose a la vía de la carrera, con una curva, en el primer rol que viene después. La línea de formación no se interrumpe: sin hito va punteada, y llega así hasta «¿Hablamos?».
  - **Carrera:** 8 estaciones de rol y la estación final «¿Hablamos?».
- **Cuatro líneas de dominio (TE, PR, PE, IA), las mismas que las categorías de skills del site:** cada una se suma en su rol, va en grueso mientras es el foco y continúa en discontinua hasta la estación final. El modelo admite además el estado fino y apagado para un dominio que termine, aunque hoy ninguno lo usa.
- **Vía de la carrera con dos texturas** según el sector, del mismo color: rayada para consultoría y lisa para cliente final.
- **Detalle de cada parada,** de rol o de formación. Los textos que el autor no haya escrito se publican como «Pendiente».
- **Formación complementaria dentro de los roles:** los cursos y certificaciones van en una lista propia del YAML (`training`). Cada uno se asigna, por su fecha, al rol en el que se hizo, y aparece en su detalle en un bloque plegable «Formación en esta etapa». No crea paradas ni alarga el plano. Si la fecha no basta para saber el rol, el autor lo indica.
- **Interacción:** en escritorio, panel lateral fijo; en móvil, acordeón bajo cada parada. Se arranca en «Usted está aquí», se selecciona con puntero o teclado y cada parada tiene un ancla. Sin JavaScript, la página se ve completa como lista ordenada.
- **Llamada a la acción:** la estación «¿Hablamos?» enlaza a `/contacto` desde su título, sin botones grandes.
- **Coherencia con «Sobre mí»:** pasa de «cerca de veinte años» a «más de veinte años» en `src/data/about.ts`.
- **Fuera de alcance:**
  - El botón «CV en PDF», porque no existe el archivo.
  - El avance de la experiencia en la home.
  - Nuevas paradas en la línea de formación más allá de las titulaciones de UPM: los cursos y certificaciones van dentro de los roles, no como paradas.
  - Cualquier cambio en la colección `blog`: no cambia el contrato de publicación de ningún post (`status`, `approvedBy`, `approvedAt`).

## Capabilities

### New Capabilities

- `experience`: la página `/experience` con la trayectoria profesional del autor como plano de red. Cubre:
  - su ruta y activación;
  - la fuente de datos en YAML y su validación;
  - las líneas de formación y de carrera en una sola línea de tiempo;
  - los sectores y los dominios con sus periodos de foco;
  - las cifras calculadas;
  - el detalle de cada parada con contenido pendiente explícito;
  - la formación complementaria asignada a cada rol;
  - la interacción, la accesibilidad y las llamadas a la acción.

### Modified Capabilities

<!-- Ninguna: no hay specs de navegación, home ni «Sobre mí». El ajuste de `about.ts` es de contenido y se recoge en Impact. -->

## Impact

- `src/content.config.ts`: nueva colección `experience` (loader `glob` sobre `src/content/experience/*.yaml`) con su schema zod, incluida la lista `training` y sus validaciones.
- `src/content/experience/trayectoria.yaml`: nuevo, con los datos confirmados por el autor, incluidos los cursos y certificaciones.
- `src/utils/experience.ts`: asigna cada elemento de `training` a su rol.
- `src/data/experience.ts`: se elimina.
- `src/components/Experience.astro`: se sustituye por el plano de red, generado a partir de la colección en tiempo de build, con el bloque «Formación en esta etapa» en el detalle de cada rol. Puede dividirse en subcomponentes.
- `src/data/sections.ts`: `experience: true`. Por eso aparece el enlace en `Header.astro` y `Footer.astro`, que ya leen `pageSections`.
- `src/data/pageSections.ts`: se revisa la descripción de la página.
- `src/data/about.ts`: «cerca de veinte años» pasa a «más de veinte años».
- No hay dependencias nuevas, ni backend, ni tracker: las colecciones de Astro ya leen YAML y el script de selección es mínimo.
- **Reversión:** `git revert` de los commits del change. Para ocultar la página basta con `experience: false`.
