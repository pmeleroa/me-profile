## 1. Diagnóstico

- [ ] 1.1 Reproducir la diferencia: abrir `/experience` en Chrome con «Auto Dark Mode for Web Contents» activado (`chrome://flags`) y en emulación móvil, y comparar con la vista normal. Registrar aquí qué colores cambian (dominios, vía, texturas, texto). Verificar con capturas antes/después en el scratchpad.
- [x] 1.2 Confirmar con el autor el navegador y los ajustes del S25 (Samsung Internet o Chrome, modo oscuro de webs, modo de pantalla Vívido/Natural) y anotarlo en la tarea. Hecho parcialmente: la captura del S25 confirma el oscurecimiento (insignias con fondo oscuro y texto claro, líneas apagadas); el navegador y el ajuste exacto siguen sin confirmar y se anotan en 4.2.

## 2. Declarar el esquema de color

- [x] 2.1 Añadir `color-scheme: dark` a `:root` en `src/styles/global.css` y `<meta name="color-scheme" content="dark" />` en `src/layouts/Layout.astro`, junto al `theme-color`. Verificar con `npm run build` y `grep -o 'name="color-scheme"[^>]*' dist/experience/index.html dist/index.html`. Hecho: `npm run build` pasa y ambas páginas llevan `<meta name="color-scheme" content="dark">`; el CSS compilado incluye `color-scheme:dark` en `:root`.
- [x] 2.2 Repetir la reproducción de 1.1 con el cambio aplicado. Verificar que, con el modo oscuro forzado, los colores de `/experience` coinciden con los de la vista normal; si no, probar `only dark` y después la sección 3. Hecho: en el S25 con Samsung Internet y el modo oscuro de webs activado, la versión de la rama (preview por red local) muestra los colores correctos; en Chrome ya se veían bien.
- [ ] 2.3 Revisar visualmente cabecera, blog, contacto y barras de scroll tras el `color-scheme`. Verificar en el navegador que no hay controles nativos con aspecto claro ni cambios de color en el resto del sitio.

## 3. Ajustes en Experience.astro (solo si 2.2 sigue mostrando diferencias)

- [ ] 3.1 Fijar los colores que sigan viéndose distintos (`opacity` de `.seg--baggage`, `color-mix` del héroe, textura rayada de 2 px), y solo esos. Verificar en emulación de móvil de densidad 3 que la textura rayada y lisa siguen distinguiéndose.
- [ ] 3.2 Comprobar el contraste de las abreviaturas de dominio y del texto sobre el fondo en la vista afectada. Verificar que `inkOn()` sigue dando texto legible sobre cada color.

## 4. Integración

- [x] 4.1 Ejecutar `npm run build` y `npx astro check` sin errores. Hecho: build de 76 páginas y `astro check` sin errores.
- [x] 4.2 Pedir al autor que abra la versión desplegada de la rama (o `astro preview` por red local) en su S25 y confirme que los colores coinciden con escritorio; registrar el resultado aquí. Si el modo Vívido es la causa, anotarlo como límite conocido. Hecho: el autor confirma en el S25 (Samsung Internet) que todo se ve bien con `astro preview --host` por la wifi local.
- [x] 4.3 Ejecutar `openspec validate fix-experience-mobile-colors --strict` y contrastar cada escenario del delta con la verificación que lo cubre.
