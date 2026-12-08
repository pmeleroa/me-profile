# Tasks

## 1. Retoque de los bloques de contenido

- [x] 1.1 Clasificar los 39 bloques `text`/`txt`. Verificar listándolos con el parser de fences (apertura/cierre, incluidos los de cuatro backticks) y registrando aquí el resultado: 32 salidas o trazas sin botón, 4 bloques que mezclan comando y salida (separar), 3 prompts de texto de los que solo 2 (`golden-sets…`) se marcan con `copy`; el L90 de `delegar-no-es-paralelizar` se descarta por llevar un `…` que elide líneas. Hecho: parser de fences sobre `src/content/blog/*.mdx`; 39 bloques clasificados (32 salidas, 4 mezclados, 3 prompts; L90 descartado por el `…`).
- [x] 1.2 Separar en dos bloques cada uno de los 4 que mezclan comando y salida: `guardar-no-es-restaurar.mdx` (aperturas en L255 y L387) y `nada-nuevo-todo-a-la-vista.mdx` (L224 y L298). El comando pasa a `bash` sin el prefijo `$ ` y la salida queda en `text` (con su `(salida: 0)` si lo tiene). Verificar con `git diff` que solo cambian la etiqueta, el prefijo y el corte entre los dos bloques, y que cada comando se ejecuta tal cual en una terminal (los de `jq` y `echo` son idénticos en Linux y macOS). Hecho: `git diff` solo muestra la etiqueta, el prefijo `$ ` y el corte; `grep -A1 "^```bash"` no encuentra ningún `$ ` inicial; el parser cuenta 53 `bash` (49+4) y 158 bloques en total (154+4).
- [x] 1.3 Marcar como `text copy` los 2 prompts de `golden-sets-y-pipelines-de-evaluacion.mdx` (L217 y L235). Verificar con `git diff` que solo cambia la línea de apertura de cada bloque. Hecho: `git diff` muestra solo las 2 líneas de apertura (`text` → `text copy`) en `golden-sets…`.
- [x] 1.4 Comprobar que ningún post cambia de estado de publicación. Verificar con `git diff --stat` y `grep` sobre `draft`, `status`, `approvedBy` y `approvedAt` que ninguno aparece en el diff; ninguna tarea de este change fija `draft: false`. Hecho: `git diff -- src | grep -E "draft|status|approvedBy|approvedAt"` no devuelve nada.

## 2. Botón de copiar y transformer del meta

- [ ] 2.1 Comprobar en el HTML de `dist/` (tras `npm run build`) si el `pre` incluye `data-language`, y registrar el resultado en esta tarea. Si falta, el transformer de 2.2 lo añade también. Verificar con `grep -o 'data-language="[a-z]*"' dist/blog/.../index.html`.
- [ ] 2.2 Añadir a `astro.config.mjs` el transformer de Shiki que traslada el meta `copy` a `data-copy` en el `pre` (y `data-language` si 2.1 lo requiere). Verificar tras `npm run build` que los 3 bloques `text copy` llevan `data-copy` y que ningún otro `text` o `txt` lo lleva.
- [ ] 2.3 Implementar en `src/pages/blog/[slug].astro` el script que envuelve los `pre` elegibles, inyecta el botón «Copiar» y copia `code.textContent`, sin inyectar nada si no existe `navigator.clipboard`. Verificar en el navegador que un bloque `bash` y un bloque `text copy` muestran el botón, que un `text` sin `copy` no, y que el portapapeles contiene el texto plano exacto del bloque.
- [ ] 2.4 Añadir estilos del botón y del contenedor bajo `.article-content`: esquina superior derecha, visible sin hover, `:focus-visible`, contraste AA sobre el fondo `#0d1117`, y sin desplazarse con el scroll horizontal. Verificar en el navegador con un bloque ancho (scroll horizontal), con el foco por teclado y en una vista de móvil.
- [ ] 2.5 Añadir la confirmación «Copiado ✓» temporal y la región `aria-live`, con el mismo patrón que `ShareButton`. Verificar que el texto de la región cambia al copiar y se vacía a los 2 segundos.

- [ ] 2.6 Implementar la variante compacta de D9: el script cuenta las líneas del bloque y, si es exactamente una, usa el contenedor flex con el botón de solo icono en columna propia, `aria-label="Copiar código"` y cambio de icono al copiar. Verificar en el navegador con un bloque de una línea corto (12 caracteres) y con el de 272 caracteres: el botón no cubre texto, el texto largo se desplaza dentro de su columna, el icono cambia al copiar y la región `aria-live` anuncia «Copiado». Verificar también que un bloque de dos líneas conserva el botón con etiqueta en la esquina.

## 3. Evento de analítica

- [ ] 3.1 Registrar `copy_code` con `content_type`, `item_id` y `code_language` por `dataLayer.push`, solo cuando `writeText` resuelve, y exponer el identificador del post al script (`data-post-id`). Verificar en la consola del navegador que, tras copiar, el último elemento de `window.dataLayer` es `['event','copy_code',{content_type:'blog_post',item_id:'<id>',code_language:'bash'}]`.
- [ ] 3.2 Verificar que si el copiado falla (por ejemplo, con `navigator.clipboard.writeText` forzado a rechazar) no se añade ningún evento `copy_code` y que el evento no contiene el texto copiado ni la URL completa.

## 4. Integración

- [ ] 4.1 Ejecutar `npm run build` y `npx astro check` sin errores, y recorrer un post de cada tipo de bloque (`bash`, `ts`, `json`, `diff`, `text copy` y `text` sin `copy`). Registrar los comandos y el resultado. Rollback: `git revert` de los commits del change, que están separados en contenido (1) y código (2 y 3).
- [ ] 4.2 Ejecutar `openspec validate add-code-copy-button --strict` y comprobar que pasa; contrastar cada escenario de `specs/blog/spec.md` con la verificación que lo cubre.

## Workflow follow-up

- Pendiente de decidir si `how-site-is-made` debe mencionar el botón de copiar al archivar; no es parte de este change.
- Archivar el change en la misma rama antes del merge y ejecutar `openspec validate --all --strict`.
