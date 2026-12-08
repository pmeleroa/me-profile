## ADDED Requirements

### Requirement: Botón de copiar en los bloques de código del artículo
La página de artículo SHALL mostrar en cada bloque de código del contenido un botón que copie al portapapeles el texto del bloque. El botón SHALL mostrarse solo cuando el navegador permite escribir en el portapapeles; si no lo permite, el bloque se muestra sin botón.

#### Scenario: Copiar un bloque de código
- **WHEN** un visitante pulsa el botón de copiar de un bloque de código de un artículo
- **THEN** el texto del bloque se copia al portapapeles y el botón muestra una confirmación textual temporal

#### Scenario: Navegador sin acceso al portapapeles
- **WHEN** se renderiza un bloque de código en un navegador que no permite escribir en el portapapeles
- **THEN** el bloque se muestra sin botón de copiar

#### Scenario: Página sin JavaScript
- **WHEN** se renderiza un artículo sin JavaScript activo
- **THEN** los bloques de código se muestran con normalidad y sin botón de copiar

### Requirement: Bloques con botón de copiar según su lenguaje
Los bloques de código de lenguaje `text` o `txt` (salida de terminal, trazas y resultados) SHALL mostrarse sin botón de copiar. Los bloques de cualquier otro lenguaje SHALL mostrar el botón. Un bloque `text` o `txt` con el meta `copy` SHALL mostrar el botón.

#### Scenario: Bloque de comandos
- **WHEN** se renderiza un bloque de lenguaje `bash`, `ts`, `json`, `diff`, `python`, `js` o `markdown`
- **THEN** el bloque muestra el botón de copiar

#### Scenario: Bloque de salida de terminal
- **WHEN** se renderiza un bloque de lenguaje `text` o `txt` sin el meta `copy`
- **THEN** el bloque no muestra el botón de copiar

#### Scenario: Prompt de texto marcado como copiable
- **WHEN** se renderiza un bloque de lenguaje `text` con el meta `copy`
- **THEN** el bloque muestra el botón de copiar

### Requirement: Contenido copiado igual al texto visible del bloque
El texto copiado SHALL ser el texto del bloque tal como se lee, sin marcado de resaltado, sin HTML y sin el texto del propio botón. El sistema SHALL copiar el texto sin interpretarlo ni transformarlo, de modo que un bloque copiable no incluye prefijos de terminal (`$ `) en el contenido que lo declara.

#### Scenario: Texto sin marcado de resaltado
- **WHEN** se copia un bloque con resaltado de sintaxis
- **THEN** el portapapeles contiene el texto plano del bloque, con sus saltos de línea y sangrías, sin etiquetas HTML

#### Scenario: Comando listo para pegar en una terminal
- **WHEN** se copia un bloque de comandos de un artículo
- **THEN** el texto copiado no contiene el prefijo `$ ` y se puede pegar y ejecutar en una terminal

### Requirement: Accesibilidad del botón de copiar
El botón de copiar SHALL ser un control de teclado con nombre accesible que indique qué copia, un estado `:focus-visible` distinguible del estado sin foco, y una confirmación del copiado anunciada mediante una región `aria-live`. El botón SHALL ser visible sin depender de `:hover`.

#### Scenario: Navegación por teclado hasta el botón
- **WHEN** el foco llega al botón de copiar de un bloque mediante teclado
- **THEN** el botón muestra un indicador de foco visible, diferenciado del estado sin foco

#### Scenario: Confirmación anunciada a tecnología de asistencia
- **WHEN** se copia un bloque de código
- **THEN** la confirmación se anuncia mediante una región `aria-live`, sin depender únicamente de un cambio visual

#### Scenario: Dispositivo sin hover
- **WHEN** un visitante abre un artículo en un dispositivo táctil
- **THEN** el botón de copiar de cada bloque elegible está visible sin necesidad de pasar el cursor por encima

#### Scenario: Bloque con desplazamiento horizontal
- **WHEN** un bloque de código es más ancho que el artículo y se desplaza horizontalmente
- **THEN** el botón de copiar permanece en su posición y no se desplaza con el contenido

### Requirement: Variante compacta del botón en bloques de una línea
Un bloque de código de una sola línea SHALL mostrar el botón de copiar en una variante compacta, de solo icono, situada en una columna propia junto al bloque, de modo que no cubra ningún carácter del texto. Los bloques de más de una línea SHALL mantener el botón con etiqueta visible.

#### Scenario: Bloque de una línea
- **WHEN** se renderiza un bloque elegible de una sola línea
- **THEN** el botón se muestra solo con icono, a un lado del texto, sin superponerse a él

#### Scenario: Línea larga con desplazamiento horizontal
- **WHEN** la única línea de un bloque es más ancha que el espacio disponible
- **THEN** el texto se desplaza horizontalmente dentro de su columna y el botón permanece visible y sin cubrir texto

#### Scenario: Nombre accesible y confirmación sin etiqueta visible
- **WHEN** un visitante copia un bloque de una línea con el botón compacto
- **THEN** el botón conserva un nombre accesible que indica que copia código, el icono cambia para confirmar y la confirmación se anuncia mediante la región `aria-live`

#### Scenario: Bloque de varias líneas
- **WHEN** se renderiza un bloque elegible de dos o más líneas
- **THEN** el botón se muestra con su etiqueta visible en la esquina superior derecha del bloque

### Requirement: Registro de analítica al copiar código sin datos identificables
Cuando un visitante completa el copiado de un bloque de código, el sistema SHALL registrar un evento de analítica `copy_code` con el tipo de contenido, el identificador del artículo y el lenguaje del bloque, sin incluir el código copiado, la URL completa ni ningún dato del visitante.

#### Scenario: Evento de analítica al copiar
- **WHEN** se completa el copiado de un bloque de código en un artículo
- **THEN** se registra un evento `copy_code` con el tipo de contenido, el identificador del artículo y el lenguaje del bloque

#### Scenario: Copiado fallido
- **WHEN** el copiado al portapapeles falla
- **THEN** no se registra ningún evento `copy_code`

#### Scenario: Evento sin datos del visitante ni del código
- **WHEN** se registra un evento `copy_code`
- **THEN** el evento no contiene el texto copiado, la URL completa del artículo ni datos del visitante
