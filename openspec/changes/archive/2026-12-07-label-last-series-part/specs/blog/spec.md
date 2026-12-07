# Spec Delta

## ADDED Requirements

### Requirement: Serie cerrada
El registro de series SHALL permitir declarar que una serie está cerrada mediante un campo `complete` opcional (booleano, `false` por defecto). Cuando una serie declara `complete: true`, su última parte SHALL ser la parte publicada con el número más alto. El campo `complete` no SHALL decidir qué posts se publican: el contrato de publicación (`draft`) sigue siendo el único que lo decide.

#### Scenario: Serie sin el campo complete
- **WHEN** una serie no declara `complete`, o lo declara como `false`
- **THEN** la serie y sus partes se presentan exactamente igual que antes de este cambio

#### Scenario: Parte final de una serie cerrada
- **WHEN** una serie declara `complete: true` y sus partes 1 a N están publicadas
- **THEN** la parte N es su última parte

### Requirement: Coherencia de una serie cerrada
La generación del sitio SHALL fallar cuando una serie con `complete: true` no tiene ninguna parte publicada o cuando su número de parte publicada más alto es distinto del número de partes de su hoja de ruta (`parts`). Los posts en borrador no SHALL contar para esa comprobación.

#### Scenario: Serie cerrada con su última parte publicada
- **WHEN** una serie declara `complete: true` y su parte publicada más alta es igual al número de partes de su hoja de ruta
- **THEN** la generación del sitio no falla

#### Scenario: Serie cerrada con la última parte sin publicar
- **WHEN** una serie declara `complete: true` y su parte final de la hoja de ruta está en borrador o sin escribir
- **THEN** la generación del sitio falla con un error que identifica la serie, la parte publicada más alta y el número de partes esperado

#### Scenario: Serie cerrada sin partes publicadas
- **WHEN** una serie declara `complete: true` y ninguna de sus partes está publicada
- **THEN** la generación del sitio falla con un error que identifica la serie

### Requirement: Indicación de última parte en el antetítulo
En la última parte de una serie cerrada, el antetítulo de serie SHALL mostrar tras «Parte N» una etiqueta (label) con el texto «Última parte», con relleno sólido de acento que la haga destacar sobre el badge «Serie». La etiqueta SHALL ser texto visible, anunciado por lectores de pantalla, no un enlace y con contraste mínimo de 4.5:1 (WCAG 2.2 AA). Las demás partes y las series no cerradas SHALL mostrar solo «Parte N». El antetítulo no SHALL mostrar el total de partes.

#### Scenario: Última parte de una serie cerrada
- **WHEN** se renderiza la parte 9 de la serie «Asistente de código local», que declara `complete: true` y tiene la parte 9 como su parte publicada más alta
- **THEN** el antetítulo muestra «Parte 9» seguido de la etiqueta «Última parte» con relleno sólido de acento, y no indica el número total de partes

#### Scenario: Parte no final de una serie cerrada
- **WHEN** se renderiza una parte de una serie con `complete: true` que no es su parte publicada más alta
- **THEN** el antetítulo muestra solo «Parte N», sin la etiqueta «Última parte»

#### Scenario: Serie abierta
- **WHEN** se renderiza la parte publicada más alta de una serie que no declara `complete` o lo declara como `false`
- **THEN** el antetítulo muestra solo «Parte N», sin la etiqueta «Última parte»

#### Scenario: Lectura con lector de pantalla
- **WHEN** un lector de pantalla recorre el antetítulo de la última parte de una serie cerrada
- **THEN** anuncia «Serie», el nombre de la serie como enlace, «Parte N» y «Última parte»

### Requirement: Cierre de la serie en el bloque de navegación
Cuando el bloque de navegación de la serie se muestra en la última parte de una serie cerrada, SHALL mostrar, en el lugar donde iría el enlace a la parte siguiente, la misma etiqueta «Última parte» del antetítulo, con el mismo aspecto. La etiqueta no SHALL ser un enlace ni un control inactivo, y SHALL estar disponible sin JavaScript. Las demás partes y las series no cerradas no SHALL mostrarla. No SHALL alterar las condiciones de visibilidad del bloque.

#### Scenario: Última parte de una serie cerrada
- **WHEN** se renderiza la última parte de una serie con `complete: true` y 2 o más partes publicadas
- **THEN** el bloque muestra el enlace a la parte anterior y la etiqueta «Última parte», que no es un enlace

#### Scenario: Última parte publicada de una serie abierta
- **WHEN** se renderiza la parte publicada más alta de una serie que no declara `complete` o lo declara como `false`
- **THEN** el bloque muestra solo el enlace a la parte anterior, sin la etiqueta «Última parte»

#### Scenario: Parte intermedia de una serie cerrada
- **WHEN** se renderiza una parte de una serie con `complete: true` que tiene una parte publicada posterior
- **THEN** el bloque muestra el enlace a la parte siguiente y no muestra la etiqueta «Última parte»

### Requirement: Etiqueta de última parte en la tarjeta de post
La tarjeta de post (listado de `/blog`, «Últimas ideas» y artículos relacionados) de la última parte de una serie cerrada SHALL mostrar la etiqueta «Última parte» junto al badge «Serie», sobre la imagen, con el mismo aspecto que en el artículo. La etiqueta no SHALL ser un enlace ni capturar el clic, ni tapar el contenido o alterar las dimensiones de la tarjeta, y no SHALL aparecer en otras tarjetas.

#### Scenario: Tarjeta de la última parte en el listado
- **WHEN** se renderiza en `/blog` la tarjeta de la parte 9 de la serie «Asistente de código local», que declara `complete: true`
- **THEN** la tarjeta muestra el badge «Serie» y a su lado la etiqueta «Última parte», con la misma altura que tendría sin ella

#### Scenario: Tarjeta en Últimas ideas y en relacionados
- **WHEN** la tarjeta de la última parte de una serie cerrada se muestra en «Últimas ideas» o en los artículos relacionados
- **THEN** muestra la etiqueta «Última parte» igual que en el listado

#### Scenario: Alineación con el badge «Serie»
- **WHEN** una tarjeta muestra el badge «Serie» y la etiqueta «Última parte»
- **THEN** la etiqueta queda inmediatamente a la derecha del badge, con la misma altura y alineada verticalmente con él

#### Scenario: Tarjeta destacada
- **WHEN** la última parte de una serie cerrada se muestra como tarjeta destacada, con la imagen a un lado del texto
- **THEN** la etiqueta queda sobre la imagen, junto al badge «Serie», y no cubre la fecha ni los metadatos

#### Scenario: Tarjeta de otra parte o de serie abierta
- **WHEN** se renderiza la tarjeta de una parte que no es la última de una serie cerrada, o de cualquier parte de una serie no cerrada
- **THEN** la tarjeta muestra solo el badge «Serie»

#### Scenario: Clic en la etiqueta
- **WHEN** un visitante activa la etiqueta «Última parte» de una tarjeta
- **THEN** navega al artículo, no a la página de la serie
