# Proposal

## Why

La parte 8 dejó un harness que recuerda, pero que se sigue usando con una pregunta por proceso: tiene todas las piezas de las partes 2 a 8 y no se pueden ver ni manejar mientras trabaja. La integración es la última carencia abierta de la lista del post 1 («vive en una terminal, no en tu flujo de trabajo»), la parte 2 prometió «una interfaz de terminal completa y un modo sin interfaz para scripts y CI», y la serie tiene que acabar con el lab convertido en la primera versión GA del harness. La parte 9 es la última de la serie. El autor cerró la tesis el 2026-11-30 en una sesión del skill `blog-post`: **la interfaz no añade capacidades: muestra lo que el harness ya tenía y te deja manejarlo. Lo que añade es que decides tú cuándo.**

El post no parte de un fallo vivido, sino de esa necesidad.

## What Changes

- **Se publica la parte 9 y última de la serie**, de tipo Guía. Título provisional: «Nada nuevo, todo a la vista: la interfaz del harness y su versión 1.0». El slug se cierra en la tarea 4.1.
- **El eje es verlo todo junto** (decisión del autor). Una sesión real en la TUI sobre una issue nueva de la tienda de la demo, gastos de envío, en la que cada parte aparece porque la tarea la necesita. Cada comando de la interfaz abre una ventana a una parte anterior, y el menú de `/` hace de índice de la serie.
- **El agente lo hace bien, con `qwen3:8b`** (decisiones del autor). El cambio de modelo no se justifica: se hace en pantalla con `/models` y `/model`, y queda como `meta` en el transcript. **Cambia una regla de la serie:** entra la mecánica de cambiar de modelo; los criterios para elegirlo siguen fuera.
- **El cierre es llevárselo puesto** (decisión del autor):
  - una release v1.0.0 de `pmeleroa/lab-harness-local` con binarios `harness`, sin renombrar el repositorio;
  - el modo sin interfaz, con `--output-format stream-json` leído con `jq`, dentro del cierre y sin sección propia;
  - el post solo dice «CI» si se ejecuta en uno; si no, dice «scripts».
- **Un agujero que el post arregla y cuenta.** Sin terminal, el lab registra hoy cada pregunta denegada como `origin: "user"` con `answer: "no"`, y le dice al modelo que el usuario la denegó y que le pregunte cómo seguir. Nadie contestó.
- **Código de `harness` que entra en el lab con el post:**
  - la TUI y sus comandos;
  - `/model` y `/models`, con una capa de settings de usuario;
  - lo que la parte 8 dejó para esta: `restoreFinished`, `readTasks`, `/resume`, `/sessions`, `/fork n`, `/tasks` y `summarizeSession`;
  - `/agents`, el consumo de los subagentes en el pie y su sección de `/context`;
  - los turnos automáticos de la interfaz (`quiet` y `onNotify`);
  - el modo sin interfaz: `-p`, el prompt por stdin y `--output-format stream-json`;
  - el razonamiento del modelo, que la TUI muestra y el transcript guarda sin que retomar lo lea (decisión del autor, por delante de `harness`).
- **La GA trae además el resto de `harness`**, porque todo tiene que llegar al lab antes del último tag: el proveedor de Anthropic, ToolSearch, los recursos, prompts y OAuth de MCP, el replay, las evals, la carga de `.env`, la lectura de `CLAUDE.md` y `.claude/agents`, y el pipeline de release con binarios de bun. El post lo enumera sin contarlo. El proveedor de Anthropic y la lectura de `CLAUDE.md` y `.claude/agents` entran sin destacarlas: ni el post ni el README del lab las presentan como referencia (decisión del autor).
- **Un solo tag** (decisión del autor): `parte-9` y `v1.0.0` van en el mismo commit, con todo. Es una excepción, para el último tag, a la regla de que el lab solo avanza con lo que cuenta el post.
- **La tienda de la demo cambia:**
  - un `package.json` con vitest, para pasar los tests en el sandbox;
  - una issue nueva en el repositorio del lab, que es una acción pública y necesita el visto bueno del autor.
- **Evidencia:**
  - la sesión real, con los pilotos declarados y los intentos fallidos publicados tal como salieron;
  - el menú de `/` como índice de la serie;
  - consultas `jq` sobre el transcript;
  - el binario probado desde cero en un contenedor Linux;
  - una ejecución sin interfaz;
  - tests deterministas.
- **Código fuera de este repositorio**, en `pmeleroa/lab-harness-local`: la PR de la parte 9 y la PR de release que abre el workflow, las dos integradas por el autor. Al integrar la segunda, el workflow crea el tag `v1.0.0` y la release, y `parte-9` se pone en el mismo commit.
- **Las pantallas de la TUI van como texto** (decisión del autor): capturadas de la sesión real con un emulador de terminal y publicadas como bloques de texto, sin imágenes.
- **Serie:** `src/content/series/asistente-codigo-local.yaml` cambia el título y el resumen de la parte 9.
- **Configuración:** en `openspec/config.yaml` cambian:
  - la entrada de la serie: el post 9, el tag, la GA, la regla de modelos, el cierre de la serie y las diferencias con `harness`;
  - las entradas de trabajo futuro que dependen del último tag.
- **Fuera de alcance:**
  - explicar el replay y las evals (serie de evaluación), el OAuth de MCP (post propio) y los criterios para elegir modelo (post propio);
  - el antes y el después con el `curl` del post 1, que se descartó en la entrevista;
  - editar los posts 1 a 8.

Contrato de publicación: no cambia. `status`, `approvedBy` y `approvedAt` no se usan en este repositorio, y `draft` sigue siendo el único control. `draft: false` en el commit final solo con la confirmación del owner registrada en `tasks.md`.

## Capabilities

### New Capabilities

(ninguna)

### Modified Capabilities

(ninguna: `skip_specs: true`. El post usa capacidades existentes de la colección `blog` y no toca `/lab/`.)

## Impact

- **Contenido:**
  - `src/content/blog/<slug>.mdx`, nuevo.
  - `src/content/series/asistente-codigo-local.yaml`.
  - `public/images/blog/<slug>.webp`, si el autor aporta imagen destacada. Las pantallas de la TUI van como texto, sin imágenes.
- **Configuración de OpenSpec:** `openspec/config.yaml` (`rules.design`).
- **Repositorios externos:**
  - `pmeleroa/lab-harness-local`, público: los tags `parte-9` y `v1.0.0` en el mismo commit, la release con binarios, los workflows de CI y release, y una issue nueva. Los tags `parte-2` a `parte-8` no cambian.
  - `harness`: no se modifica en este change. Qué pasa con él cuando el lab sea su 1.0 es una pregunta abierta.
- **Comportamiento del lab:**
  - Sin prompt y con terminal, arranca la TUI. Con prompt, `-p` o stdin, hace una tarea y sale, como hasta ahora.
  - `/model` escribe el modelo por defecto en `~/.harness/settings.json`.
  - Sin terminal, una pregunta denegada deja de atribuirse al usuario.
  - Dependencias nuevas en el lab: `ink` y `react` para la TUI, y las que traiga el resto de `harness` (el SDK de Anthropic con su proveedor).
  - Quien siga los comandos de los posts 2 a 8 sobre sus tags no ve cambios.
- **Dependencias en `me-profile`:** ninguna. Las pantallas de la TUI se publican como texto.
- **Privacidad:** el transcript y las capturas guardan todo lo que vio el agente. Las salidas salen de un contenedor con rutas neutras y se escanean antes de publicarlas.
- **Tamaño:** probablemente por encima de las partes 4 a 8 (29 a 32 KB). `design.md` fija el orden de recorte.
- **SEO:** página nueva con `isPartOf` de la serie. Las partes 1 a 8 ganan una entrada en el bloque de navegación.
