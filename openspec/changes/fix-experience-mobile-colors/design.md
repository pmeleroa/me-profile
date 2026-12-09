## Context

El sitio usa un fondo oscuro fijo (`--color-bg: #08080f`) y no tiene tema claro. En `src/layouts/Layout.astro` solo hay `<meta name="theme-color">`; no hay `color-scheme` en ningún sitio (comprobado con `grep` en `src/` y `public/`). `Experience.astro` pinta con hex fijos (dominios `#61DAFB`, `#F6AD55`, `#FC8181`, `#A78BFA`; vía `#3b3b5e`; tinta `#e8e8f2`), más `color-mix`, `opacity` y degradados de 2 px para la textura rayada.

El autor ve la página distinta en un Samsung S25. Su captura muestra las insignias TE/PR/PE/IA con fondo oscuro y texto claro (en el diseño son claras con texto oscuro vía `inkOn()`) y las líneas de dominio apagadas: la firma de un oscurecimiento algorítmico que invierte la luminosidad. El navegador exacto no consta (la barra parece la de Samsung Internet).

## Goals / Non-Goals

**Goals:**
- Que `/experience` se vea con los mismos colores en escritorio y móvil.
- Que el sitio deje claro al navegador que ya es oscuro.

**Non-Goals:**
- Crear un tema claro.
- Cambiar la paleta, el YAML o el diseño del plano.
- Corregir el perfil de color de la pantalla del dispositivo (el modo «Intenso/Vívido» del S25 satura todas las webs y no se arregla desde el sitio).

## Decisions

**D1. Declarar `color-scheme: dark` en CSS y en `<meta>`.** Es la señal estándar para que Samsung Internet y Chrome Android no apliquen oscurecimiento algorítmico. Se pone en `:root` (`global.css`) y en `Layout.astro`, y no solo en `Experience.astro`, porque el oscurecimiento actúa sobre toda la página y un componente aislado no basta. Alternativa descartada: `<meta name="color-scheme" content="only dark">` y `color-scheme: only dark`; es más agresivo, pero `dark` ya basta cuando el CSS fija un fondo oscuro, y `only` impediría que los controles nativos sigan al sistema si algún día se añade un tema claro.

**D2. Verificar antes de ampliar el arreglo.** La captura apunta al oscurecimiento forzado, pero no prueba que D1 lo evite en ese navegador. Se verifica con DevTools (Chrome, flag «Auto Dark Mode for Web Contents» y emulación de `prefers-color-scheme`) y, si no basta, con la depuración remota del S25 del autor. Solo si tras D1 sigue habiendo diferencia se tocan los colores de `Experience.astro` (D3).

**D3. Colores de `Experience.astro` solo si D2 lo exige.** Candidatos: `opacity: 0.4` de `.seg--baggage` (fijarlo con `rgba`), `color-mix` en el degradado del héroe, y la textura rayada de 2 px (en pantallas de densidad alta puede promediarse y verse como un color liso). Cada ajuste se limita a lo que se vea distinto, sin rediseñar.

## Risks / Trade-offs

- [D1 no basta en Samsung Internet] → probar `content="only dark"` y `color-scheme: only dark`, y como último recurso fijar los colores en D3; D2 lo detecta con la verificación en dispositivo; si no es, se amplía D3 con la causa real y se actualizan estos artefactos.
- [`color-scheme: dark` cambia controles nativos de todo el sitio] → revisión visual de cabecera, blog y contacto; es lo esperado en un sitio oscuro.
- [El modo de pantalla Vívido no es corregible] → se documenta en las tareas como límite conocido, no como defecto del sitio.

## Migration Plan

Cambio de CSS y `<meta>`, sin datos ni rutas. Despliegue normal; reversión con `git revert` del commit.

## Open Questions

- ¿Es Samsung Internet o Chrome, y con qué ajuste de modo oscuro? Si D1 no basta en el dispositivo, decide si se usa `only dark` o D3.
