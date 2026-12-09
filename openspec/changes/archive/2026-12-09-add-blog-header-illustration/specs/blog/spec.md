# Spec Delta

## ADDED Requirements

### Requirement: Ilustración decorativa en la cabecera del listado
La cabecera del listado de `/blog` SHALL mostrar una ilustración de fondo que acompañe a la etiqueta, el titular y el subtítulo. La ilustración SHALL ser puramente decorativa: SHALL ocultarse a las tecnologías de apoyo y no SHALL recibir foco ni capturar eventos de puntero. SHALL ser estática, sin movimiento, y no SHALL requerir JavaScript ni cargar un recurso de red propio.

#### Scenario: La cabecera muestra la ilustración
- **WHEN** un visitante abre `/blog`
- **THEN** la cabecera muestra la ilustración detrás de la etiqueta «Blog», el titular «Ideas en voz alta» y el subtítulo

#### Scenario: La ilustración no es contenido para tecnologías de apoyo
- **WHEN** un lector de pantalla recorre la cabecera de `/blog`
- **THEN** no anuncia la ilustración y lee solo la etiqueta, el titular, el subtítulo y los filtros

#### Scenario: La ilustración no intercepta la interacción
- **WHEN** el visitante pulsa o hace foco en un chip de tipo, en el selector de tags o en cualquier otro control de la cabecera
- **THEN** el control responde como antes y la ilustración no lo tapa ni recibe el evento

#### Scenario: Sin JavaScript
- **WHEN** `/blog` se carga con JavaScript desactivado
- **THEN** la cabecera sigue mostrando la ilustración

### Requirement: Legibilidad del texto sobre la ilustración
El texto de la cabecera del listado SHALL mantener su legibilidad sobre la ilustración. La ilustración SHALL atenuarse bajo el bloque de texto centrado, de modo que el contraste de la etiqueta, el titular y el subtítulo con su fondo no sea menor que antes de añadirla. La ilustración SHALL usar los colores de la paleta del sitio.

#### Scenario: Texto centrado legible en escritorio
- **WHEN** `/blog` se abre en un ancho de escritorio
- **THEN** la ilustración es visible en los flancos de la cabecera y queda atenuada tras el texto centrado, que se lee con el mismo contraste que sin ilustración

#### Scenario: Texto legible en móvil
- **WHEN** `/blog` se abre en un ancho de móvil
- **THEN** la ilustración se muestra más atenuada que en escritorio y el texto se lee con el mismo contraste que sin ilustración

### Requirement: La ilustración no altera la cabecera del listado
La ilustración SHALL NOT cambiar el comportamiento de la cabecera del listado. El desplegable del filtro de tags SHALL seguir mostrándose completo por encima de las tarjetas, sin recortarse por los límites de la ilustración, y la cabecera SHALL NOT generar desbordamiento horizontal ni desplazar el contenido del listado.

#### Scenario: El desplegable de tags no se recorta
- **WHEN** el visitante abre el selector de tags en la cabecera
- **THEN** el panel se muestra completo, por encima de las tarjetas y de la ilustración, sin recortarse

#### Scenario: Sin desbordamiento horizontal
- **WHEN** `/blog` se abre en cualquier ancho de pantalla, desde 320 px
- **THEN** la página no muestra barra de desplazamiento horizontal por causa de la ilustración

### Requirement: Ilustración propia de la cabecera del listado
La ilustración SHALL aparecer únicamente en la cabecera del listado de `/blog`. La página de serie y la página de cada artículo SHALL NOT mostrarla.

#### Scenario: Otras páginas del blog no cambian
- **WHEN** un visitante abre `/blog/series/<id>` o la página de un artículo
- **THEN** su cabecera se muestra sin la ilustración
