## ADDED Requirements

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
