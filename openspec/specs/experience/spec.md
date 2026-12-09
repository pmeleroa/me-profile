# experience Specification

## Purpose

Define el contrato de la página `/experience`: la trayectoria profesional real del autor como plano de red, con una línea de formación y una línea de carrera en una sola línea de tiempo, sectores en la vía y dominios como líneas, generada a partir de un recurso YAML y sin cifras ni hechos inventados.

## Requirements

### Requirement: Ruta y navegación de la página
El sistema SHALL servir en `/experience` una página estática con la cabecera y el footer globales del sitio. La cabecera y el footer MUST enlazar a ella con la etiqueta «Experiencia».

#### Scenario: Página publicada y enlazada
- **WHEN** un visitante abre cualquier página pública del sitio
- **THEN** la cabecera y el footer muestran un enlace «Experiencia» a `/experience`
- **AND** `/experience` responde con la página de la trayectoria

### Requirement: Fuente de datos en YAML
Los textos, las paradas, los sectores, los dominios, la formación complementaria y la estación final SHALL definirse en un único recurso YAML del repositorio. La página MUST generarse a partir de él, de modo que un cambio en el YAML se refleje sin tocar el componente.

#### Scenario: Nuevo rol en el YAML
- **WHEN** el autor añade un rol al YAML y se vuelve a generar el sitio
- **THEN** la página muestra la nueva estación, con su tramo y su cota, sin ningún otro cambio en el código

### Requirement: Validación del YAML
Un YAML con un dato inválido MUST hacer fallar la generación del sitio con un mensaje que identifique el dato. Son inválidos:
- un campo obligatorio ausente o con un tipo incorrecto;
- una referencia a una parada que no existe;
- un fin de foco anterior o igual a su inicio;
- más de una estación actual;
- roles fuera de orden cronológico.

#### Scenario: Referencia rota
- **WHEN** un dominio del YAML empieza en una parada que no existe
- **THEN** el build falla y el mensaje nombra el dominio y la referencia

#### Scenario: Dos estaciones actuales
- **WHEN** dos roles del YAML se marcan como actuales
- **THEN** el build falla y no se publica la página

### Requirement: Solo datos reales de la trayectoria
La página MUST mostrar únicamente paradas, fechas, sectores y dominios confirmados por el autor. MUST NOT mostrar empresas genéricas, periodos de ejemplo ni cifras de impacto sin validar. Lo que el autor aún no haya aportado MUST mostrarse como pendiente o no mostrarse, nunca rellenarse.

#### Scenario: Sin datos de relleno
- **WHEN** se genera la página
- **THEN** el HTML no contiene «Empresa A» ni ninguna otra empresa genérica, ni la cifra «+100 desarrolladores»

### Requirement: Paradas en una sola línea de tiempo
El plano SHALL mostrar, en una única secuencia ordenada por fecha, las paradas de formación y las estaciones de rol, y al final la estación final. Si una parada de formación y un rol tienen la misma fecha, la parada de formación MUST ir antes.

#### Scenario: Recorrido actual
- **WHEN** se genera la página con los datos actuales
- **THEN** las paradas aparecen en este orden: Ingeniería Técnica en Informática de Sistemas (UPM, 2004), Programador Senior (Accenture, 2004), Analista de Sistemas (Capgemini, 2006), Líder Técnico (Carrefour España, 2008), Máster en Dirección de Sistemas de Información y Comunicación (UPM, 2010), Arquitecto de Soluciones IT (Carrefour España, 2018), Arquitecto Cloud e Integración (El Corte Inglés, 2019), Responsable del Área de Arquitectura Técnica (El Corte Inglés, 2023), Principal Architect (NFQ, feb. 2026) y Principal Architect (Knowmad Mood, ago. 2026)
- **AND** la última es la estación final «¿Hablamos?»

### Requirement: Línea de formación
La formación SHALL dibujarse como una línea continua en el tiempo, distinguible de la vía y de los dominios por su forma y su relleno, no solo por el color. Cada hito MUST ser un tramo con relleno que empieza en su estación y termina uniéndose a la vía de la carrera, con una curva, en el primer rol posterior. Donde no hay hito, la línea MUST continuar punteada, desde la primera estación de formación hasta la estación final.

#### Scenario: Tramos de formación
- **WHEN** se genera la página con los datos actuales
- **THEN** el tramo de Ingeniería empieza en su estación y se une a la vía en Programador Senior (Accenture, 2004)
- **AND** el tramo del Máster empieza en su estación y se une a la vía en Arquitecto de Soluciones IT (Carrefour España, 2018)
- **AND** en la fila del Máster la vía de la carrera pasa sin parar
- **AND** entre esos tramos y hasta «¿Hablamos?» la línea de formación continúa punteada, sin interrupción

### Requirement: Cifras calculadas del titular
El titular SHALL mostrar «N años. M estaciones.». N MUST calcularse como el año en curso menos el año de inicio del primer rol, y M como el número de roles. Las paradas de formación y la estación final no cuentan. Ninguna de las dos cifras MUST escribirse a mano.

#### Scenario: Cifras en 2026
- **WHEN** se genera la página en 2026 con los datos actuales
- **THEN** el titular dice «22 años. 8 estaciones.»

#### Scenario: Nueva parada de formación
- **WHEN** se añade una parada de formación al YAML
- **THEN** el titular sigue diciendo «8 estaciones»

### Requirement: Duración de cada tramo
Bajo cada tramo de la carrera entre dos roles consecutivos, el plano SHALL mostrar su duración calculada: en meses si dura menos de un año, en años redondeados al medio año más cercano en otro caso (por ejemplo, «1 año y medio»). La diferencia MUST calcularse en meses, tomando enero cuando un rol no tiene mes. Una parada de formación intermedia MUST NOT partir el tramo. La estación actual MUST NOT mostrar duración: ya la marca «Estoy aquí».

#### Scenario: Tramos actuales
- **WHEN** se genera la página con los datos actuales
- **THEN** los tramos muestran, en orden, 1 año y medio, 2 años y medio, 10 años, 1 año y medio, 4 años, 2 años y medio y 6 meses, y la estación actual no muestra duración

### Requirement: Sector en la vía
Cada tramo de la vía de la carrera SHALL indicar el sector del rol del que sale, con el mismo color pero una textura distinta para consultoría y para cliente final, de modo que se distingan por la forma y no por el tono. Una leyenda MUST explicar las texturas, y el detalle de cada rol MUST nombrar su sector en texto.

#### Scenario: Sectores actuales
- **WHEN** se genera la página con los datos actuales
- **THEN** los tramos que salen de Accenture, Capgemini, NFQ y Knowmad Mood tienen la textura de consultoría (rayada), y los que salen de Carrefour España y El Corte Inglés la de cliente final (lisa)

### Requirement: Líneas de dominio y su periodo de foco
El plano SHALL dibujar una línea por dominio, identificada por su abreviatura y su color, que empieza en el rol en el que el dominio pasa a ser foco del autor. Una leyenda MUST nombrar cada dominio. La abreviatura MUST mostrarse sobre la línea para no depender solo del color.

#### Scenario: Dominios actuales
- **WHEN** se genera la página con los datos actuales
- **THEN** TE (Tecnología) está en foco desde Accenture 2004 sin fin
- **AND** PE (Personas), desde Carrefour España 2008 sin fin
- **AND** PR (Procesos), desde Carrefour España 2018 (Arquitecto de Soluciones IT) sin fin
- **AND** IA (Inteligencia artificial), desde El Corte Inglés 2023 sin fin

### Requirement: Estados de una línea de dominio
Mientras el dominio está en foco, su línea SHALL dibujarse gruesa y con su color pleno. Cuando deja de estarlo, MUST continuar fina y apagada hasta la estación actual. Solo las líneas cuyo foco no ha terminado MUST continuar, discontinuas, hasta la estación final.

#### Scenario: Haz en la estación actual
- **WHEN** se genera la página con los datos actuales
- **THEN** en la estación actual llegan TE, PR, PE e IA gruesas y con su color pleno
- **AND** las cuatro continúan discontinuas hasta «¿Hablamos?»

### Requirement: Formación complementaria por rol
Los cursos y certificaciones SHALL definirse en una lista propia del YAML (`training`), con título, emisor, tipo (certificación o curso), fecha (año y, opcionalmente, mes) y horas opcionales. Cada elemento MUST asignarse al rol cuyo periodo contiene su fecha: desde el inicio del rol hasta el inicio del siguiente, o sin fin si es el actual. La asignación MUST calcularse a partir de los datos, salvo que el elemento indique su rol con `role`.

#### Scenario: Asignación por fecha
- **WHEN** el YAML recoge Kraken Hunter (Sysdig, ene. 2024)
- **THEN** aparece en el detalle de Responsable del Área de Arquitectura Técnica (El Corte Inglés, 2023) sin que se haya escrito el rol

#### Scenario: Rol indicado a mano
- **WHEN** un elemento de 2019 sin mes indica `role: el-corte-ingles-2019`
- **THEN** aparece en el detalle de Arquitecto Cloud e Integración y el build no falla

### Requirement: Validación de la formación complementaria
Un elemento de `training` MUST hacer fallar la generación del sitio, con un mensaje que identifique el dato, si:
- su rol no puede determinarse sin ambigüedad a partir de su fecha;
- indica un `role` que no existe o cuyo periodo no contiene su fecha;
- es anterior al inicio del primer rol, porque entonces va en la línea de formación.

#### Scenario: Año que cruza un cambio de rol
- **WHEN** un elemento solo tiene año (2019) y en ese año empieza otro rol (El Corte Inglés, sep. 2019)
- **THEN** el build falla salvo que el elemento indique su `role` o su mes

#### Scenario: Anterior a la carrera
- **WHEN** un elemento de `training` tiene una fecha anterior al inicio del primer rol
- **THEN** el build falla y el mensaje nombra el elemento

### Requirement: La formación complementaria no altera el plano
La formación complementaria MUST NOT crear paradas ni filas en el plano, ni cambiar el titular, las cotas o los dominios.

#### Scenario: Sin paradas nuevas
- **WHEN** se añaden elementos a `training`
- **THEN** el plano tiene las mismas filas y el titular sigue diciendo «8 estaciones»

### Requirement: Estación actual
La estación del rol en curso SHALL marcarse visualmente con «Estoy aquí» y MUST exponerse a tecnologías de asistencia como el paso actual del recorrido.

#### Scenario: Estación actual marcada
- **WHEN** se genera la página con los datos actuales
- **THEN** la estación de Knowmad Mood muestra «Estoy aquí» y es la única marcada como paso actual

### Requirement: Estación final
La estación final SHALL titularse con el texto del YAML y nombrar lo que sigue en servicio, derivado de los datos: los dominios cuyo foco no ha terminado.

#### Scenario: Lo que sigue en servicio
- **WHEN** se genera la página con los datos actuales
- **THEN** la estación final se titula «¿Hablamos?» y las líneas de los dominios sin `until` llegan hasta ella en discontinuo

### Requirement: Icono del tipo de parada
Cada parada SHALL mostrar un icono decorativo junto a su organización que distinga formación (birrete) de empresa (edificio). El icono MUST NOT ser el único medio de conocer el tipo: el detalle indica el tipo en texto.

#### Scenario: Tipo visible de un vistazo
- **WHEN** se genera la página con los datos actuales
- **THEN** las paradas de formación llevan el icono de birrete y los roles el de edificio
- **AND** los iconos están ocultos a las tecnologías de apoyo (`aria-hidden`)

### Requirement: Detalle de un rol
El detalle de cada rol SHALL mostrar cargo, empresa, periodo, sector, los dominios en foco en él derivados de los datos, un texto breve, etiquetas y su formación complementaria. Si no hay texto, MUST mostrarse «Pendiente». Si un rol no tiene dominios en foco, etiquetas o formación complementaria, esa parte MUST omitirse.

#### Scenario: Dominios derivados
- **WHEN** se muestra el detalle del rol de NFQ
- **THEN** sus dominios en foco son TE, PR, PE e IA, sin que se hayan escrito a mano en ese rol

#### Scenario: Rol sin texto
- **WHEN** un rol no tiene texto en el YAML
- **THEN** su detalle muestra «Pendiente» donde iría el texto y no muestra ningún texto sustituto

### Requirement: Bloque «Formación en esta etapa»
La formación complementaria de un rol SHALL mostrarse en su detalle en un bloque «Formación en esta etapa» que indique cuántos elementos tiene y los liste en orden cronológico, cada uno con título, emisor, fecha, tipo y, si las hay, horas. El bloque MUST ser un desplegable nativo del navegador, abierto por defecto sea cual sea el número de elementos; el visitante puede plegarlo.

#### Scenario: Formación de un rol
- **WHEN** se muestra el detalle de Responsable del Área de Arquitectura Técnica (El Corte Inglés, 2023)
- **THEN** el bloque «Formación en esta etapa (2)» está abierto y lista Kraken Hunter (Sysdig, ene. 2024) y TL500 (Red Hat, jul. 2025), en ese orden

#### Scenario: Muchos elementos
- **WHEN** un rol tiene más de tres elementos de formación complementaria
- **THEN** el bloque también aparece abierto, con el número de elementos en su título

#### Scenario: Rol sin formación
- **WHEN** un rol no tiene formación complementaria asignada
- **THEN** su detalle no muestra el bloque «Formación en esta etapa»

### Requirement: Detalle de una parada de formación
El detalle de cada parada de formación SHALL mostrar título, centro, fecha, tipo (titulación, certificación o curso), un texto breve y etiquetas. Si no hay texto, MUST mostrarse «Pendiente». Un dato que el autor no ha dado, como un nombre exacto, MUST NOT completarse.

#### Scenario: Máster con el nombre aportado por el autor
- **WHEN** el YAML recoge el Máster con el nombre que dio el autor, su centro y su año
- **THEN** su detalle muestra «Máster en Dirección de Sistemas de Información y Comunicación», «UPM», «2010» y «Titulación»
- **AND** no se añade ningún dato que el autor no haya dado

### Requirement: Contenido de los datos como texto plano
Los textos de la trayectoria MUST mostrarse como texto plano. MUST NOT interpretarse como HTML ni ejecutar código.

#### Scenario: Marcado en un texto
- **WHEN** el texto de una parada contiene `<strong>`
- **THEN** la página muestra los caracteres literalmente y no aplica el marcado

### Requirement: Selección de parada en escritorio
En anchos de escritorio, la página SHALL mostrar el detalle de una única parada seleccionada en un panel lateral fijo en vertical (sigue visible al desplazarse por el plano), unido al título de la parada por un conector de puntos, igual que el círculo de la estación se une a su título. La parada seleccionada al cargar MUST ser la estación actual. Cada parada, de rol o de formación, MUST poder seleccionarse con puntero y con teclado.

#### Scenario: Panel unido a la parada
- **WHEN** el visitante selecciona una parada en escritorio
- **THEN** el panel permanece fijo en vertical y un conector de puntos con un codo une el título de la parada con la tarjeta, aunque estén a alturas distintas

#### Scenario: Seleccionar con teclado
- **WHEN** el visitante enfoca la estación de El Corte Inglés 2019 con Tab y pulsa Intro
- **THEN** el panel muestra el detalle de Arquitecto Cloud e Integración y esa estación queda marcada como seleccionada

#### Scenario: Estado inicial
- **WHEN** el visitante abre `/experience` sin ancla
- **THEN** el panel muestra el detalle de la estación actual

### Requirement: Detalle en móvil
En anchos de móvil, la página SHALL mostrar el detalle de cada parada desplegado bajo ella, en lugar de en un panel lateral. Al cargar MUST estar desplegada la estación actual.

#### Scenario: Abrir otra parada en móvil
- **WHEN** el visitante, con 390 px de ancho, pulsa la parada del Máster
- **THEN** su detalle se despliega bajo ella sin provocar scroll horizontal

### Requirement: Ancla por parada
Cada parada, de rol o de formación, SHALL tener un identificador estable que permita enlazarla. Abrir `/experience#<identificador>` MUST seleccionar esa parada al cargar. Un identificador que no existe MUST dejar seleccionada la estación actual.

#### Scenario: Enlace directo
- **WHEN** el visitante abre `/experience` con el ancla de la estación de Carrefour España 2018
- **THEN** la página muestra seleccionada esa estación en lugar de la actual

#### Scenario: Ancla desconocida
- **WHEN** el visitante abre `/experience#no-existe`
- **THEN** la página muestra seleccionada la estación actual

### Requirement: Contenido completo sin JavaScript
Sin JavaScript, la trayectoria SHALL estar disponible completa como lista ordenada de paradas, con el detalle de cada una visible. Ningún contenido de la página MUST quedar oculto a la espera de un script.

#### Scenario: JavaScript desactivado
- **WHEN** el visitante abre `/experience` con JavaScript desactivado
- **THEN** ve el titular, la leyenda, todas las paradas en orden con su detalle y las llamadas a la acción

#### Scenario: Formación sin JavaScript
- **WHEN** el visitante abre `/experience` con JavaScript desactivado
- **THEN** el bloque «Formación en esta etapa» de cada rol aparece abierto con todos sus elementos y se puede plegar y desplegar sin depender de ningún script

### Requirement: Accesibilidad del plano
El dibujo del plano SHALL ser decorativo para tecnologías de asistencia, y la trayectoria MUST exponerse como lista ordenada en la que cada parada indica en texto si es de formación o un rol. El texto MUST cumplir el contraste WCAG 2.2 AA, y las paradas seleccionables MUST tener foco visible.

#### Scenario: Lector de pantalla
- **WHEN** un lector de pantalla recorre la página
- **THEN** anuncia una lista ordenada de paradas, cada una con su tipo y su detalle, y no anuncia elementos del dibujo

### Requirement: Resaltado y animación de la parada seleccionada
La parada seleccionada SHALL quedar resaltada en texto (nombre y organización) y en su círculo de estación, también cuando es la estación actual. Al seleccionar otra parada, el círculo SHALL hacer una breve animación y el detalle (panel en escritorio, desplegable en móvil) SHALL entrar con un fundido y un leve desplazamiento. La animación MUST NOT ejecutarse en la carga inicial del detalle, solo tras una acción del visitante.

#### Scenario: Seleccionar una parada
- **WHEN** el visitante pulsa una parada
- **THEN** su nombre, su organización y su círculo aparecen resaltados y el resto no
- **AND** el detalle entra con animación

### Requirement: Movimiento reducido
Con `prefers-reduced-motion: reduce`, la página MUST mostrar los cambios de selección y de despliegue sin transiciones ni animaciones.

#### Scenario: Movimiento reducido activo
- **WHEN** el visitante tiene `prefers-reduced-motion: reduce` y selecciona otra parada
- **THEN** el detalle cambia sin transición

### Requirement: Uso adaptable
La página SHALL usarse sin scroll horizontal a 360, 390, 768 y 1440 px de ancho, con el plano en vertical en todos ellos.

#### Scenario: Zona de toque
- **WHEN** se mide el área pulsable del título de cada parada en cualquier ancho
- **THEN** mide al menos 44 px de alto

#### Scenario: Tablet
- **WHEN** se abre la página a 744 o 768 px de ancho
- **THEN** se muestra el panel lateral con el conector y no el acordeón de móvil

#### Scenario: Anchos de verificación
- **WHEN** se abre la página a 360, 390, 768 y 1440 px de ancho
- **THEN** no hay scroll horizontal y el plano se dibuja en vertical

### Requirement: Llamadas a la acción
La estación final «¿Hablamos?» SHALL enlazar a `/contacto` (`final.cta.href` del YAML) desde su título «¿Hablamos?», sin un enlace aparte con texto propio. La página MUST NOT mostrar botones grandes de acción bajo el plano ni ofrecer la descarga de un CV mientras no exista el archivo.

#### Scenario: Acciones disponibles
- **WHEN** el visitante llega a la estación «¿Hablamos?»
- **THEN** el título «¿Hablamos?» es un enlace a `/contacto`
- **AND** no hay botones de acción bajo el plano ni enlace a un CV en PDF

### Requirement: Coherencia de la duración de la trayectoria
Ninguna otra página del sitio MUST afirmar una duración de la trayectoria incompatible con la cifra de años calculada en `/experience`.

#### Scenario: Sobre mí
- **WHEN** se genera la sección «Sobre mí» de la home
- **THEN** habla de «más de veinte años» de experiencia y no de «cerca de veinte años»

### Requirement: Colores consistentes entre dispositivos
La página `/experience` MUST mostrar los mismos colores en escritorio y en móvil: los de cada dominio, la vía, las texturas de sector y el texto MUST ser los definidos por el diseño, sin que el navegador los reajuste. Los dominios MUST seguir distinguiéndose por su abreviatura y su leyenda, no solo por el color.

#### Scenario: Modo oscuro forzado del navegador
- **WHEN** se abre `/experience` en un navegador móvil con el oscurecimiento automático de webs activado
- **THEN** los colores de TE, PR, PE e IA, de la vía y de las texturas lisa y rayada son los mismos que en escritorio
- **AND** el texto conserva su contraste sobre el fondo

### Requirement: Esquema de color declarado
El sitio SHALL declarar que su esquema de color es oscuro, con `color-scheme: dark` en el CSS de `:root` y en `<meta name="color-scheme">`, para que el navegador no lo oscurezca ni lo invierta por su cuenta.

#### Scenario: Esquema de color declarado
- **WHEN** se genera cualquier página del sitio
- **THEN** el documento declara `color-scheme: dark` en `<meta name="color-scheme">` y en el CSS de `:root`
