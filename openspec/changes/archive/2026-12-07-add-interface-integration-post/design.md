# Design

## Context

La motivación está en `proposal.md`, apartado Why. El autor tomó las decisiones el 2026-11-30. Las seis primeras, en una sesión del skill `blog-post`; las cuatro últimas, al capturar este change:

- **Eje:** verlo todo junto, una sesión real en la TUI. **Cierre:** llevárselo puesto, la GA.
- **Modelo:** que el agente lo haga bien, con `qwen3:8b`, sin justificar el cambio. `/model` y `/models` entran en el recorrido.
- **Tarea:** una issue nueva de la tienda, gastos de envío.
- **Modo sin interfaz:** en el cierre, con la GA.
- **Tesis:** la interfaz no añade capacidades: muestra lo que el harness ya tenía y te deja manejarlo. Lo que añade es que decides tú cuándo.
- **La GA:** una release v1.0.0 de `lab-harness-local` con el binario `harness`, sin renombrar el repositorio.
- **Un solo tag:** `parte-9` y `v1.0.0` en el mismo commit, con todo lo de `harness`.
- **El proveedor de Anthropic y la lectura de `CLAUDE.md` y `.claude/agents`:** entran sin destacarlas.
- **El razonamiento:** la TUI lo muestra y el transcript lo guarda.
- **La TUI en el post:** pantallas como texto.

**`lab-harness-local`** (`origin/main` en `a37f1e1`, que es el tag `parte-8`; versión 0.7.0, `private: true`):

- **Una pregunta por proceso.** `npm run dev -- "<pregunta>"`, con el prompt posicional. No hay TUI, ni REPL, ni comandos de barra.
- **Sin terminal ya deniega**, desde el tag `parte-4`: `src/cli.ts` usa `denyAllApprover` si `stdin` o `stderr` no son una terminal. El run sale con 0 si acaba en `end_turn`, con 1 si no, con 130 con Ctrl+C y con 2 por argumentos inválidos.
- **Pero lo apunta como tuyo.** `denyAllApprover` (`src/core/loop.ts`) devuelve `{ kind: "deny", feedback: "No interactive user available." }`, y el bucle lo guarda como `approval` con `origin: "user"` y `answer: "no"`. Al modelo le llega «The user denied this action: No interactive user available. Do not retry it with another tool; ask the user how to proceed if needed.».
- **El adaptador descarta el razonamiento.** `src/providers/openai.ts` solo acumula `content` y `tool_calls`; ignora `reasoning` y `reasoning_content` sin avisar.
- **La reserva de respuesta** es `maxTokens` (4.096) sin pasar del 25 % de la ventana (`RESERVE_FRACTION` en `src/core/loop.ts`), y es el `max_tokens` que se envía: 2.048 tokens con una ventana de 8.192, razonamiento incluido.
- **Instrucciones del proyecto:** solo `AGENTS.md` (`src/context/instructions.ts`).
- **Settings:** solo los del proyecto (`<workspace>/.harness/settings.json`), más `--allow` y `--deny`. No hay capa de usuario.
- **Protección de `~/.harness`:** desde la parte 8, una `deny` integrada de escritura y la ruta entre las ocultas del sandbox, pero solo para `~/.harness/sessions`.
- **Ni CI ni releases:** no hay `.github/`.
- **La tienda (`examples/demo`):** `src/cart.ts`, `src/pricing.ts` y `test/pricing.test.ts`, unas 45 líneas, sin `package.json`. Tiene la skill `convencion-commits`, el hook `check-commit.mjs` y `.mcp.json` con `github-mcp-server` limitado a `issue_read` y `--read-only`.
- **Tamaño:** 54 ficheros TypeScript y 9.795 líneas entre `src` y `test`.

**`harness`** (`~/workspaces/personal/harness`, `master`, `762730a`, sin remoto ni tags; leído el 2026-11-30):

- **La interfaz:** `src/tui/` (con Ink), `src/ui/` y `src/repl/commands.ts`, unas 3.000 líneas. Dependencias: `ink` y `react`.
- **Los comandos:** `/mode`, `/model`, `/models`, `/context`, `/skills`, `/agents`, `/tasks`, `/mcp`, `/stop`, `/sessions`, `/resume`, `/fork [n]`, `/compact`, `/clear` y `/exit`, más cada skill como `/<nombre>` y cada prompt MCP como `/<servidor>:<prompt>`.
- **`/model`:** cambia el modelo desde el siguiente mensaje y lo guarda como defecto en el settings de usuario (`saveUserModel`), con aviso si el del proyecto fija otro. `setModel` escribe un `meta` nuevo en la sesión y, si la ventana no está fijada por settings o flag, toma la del catálogo o la del adaptador.
- **`/models`:** lista el catálogo del endpoint. El de Ollama (`/v1/models`) no trae la ventana (comprobado el 2026-11-30).
- **El modo sin interfaz:** `-p`/`--print`; el prompt por stdin si no hay terminal; `--output-format text | stream-json`, que escribe cada evento del bus como una línea JSON, más una línea `mcp_status` al arrancar; `--no-tui`; y salida con 0 o 1 según `end_turn`. No hay prompt posicional: un posicional es un subcomando (`models` o `replay`).
- **Los turnos automáticos:** `onNotify` lanza un turno cuando llega el aviso de una tarea en segundo plano y no hay nada escrito. Un aviso `quiet` se guarda sin lanzar turno.
- **El razonamiento:** su adaptador OpenAI emite `thinking_delta` desde `reasoning_content` o `reasoning`, para la interfaz. No lo mete en el mensaje, así que no llega al transcript.
- **Lo que el lab no tiene:**
  - `providers/anthropic.ts`, con el SDK de Anthropic;
  - `tools/tool-search.ts`;
  - `mcp/oauth.ts`, con los recursos y prompts de MCP;
  - `session/replay.ts` y `evals/`;
  - `env.ts`, la carga de `.env`;
  - `context/builder.ts`, el system prompt base, con memoria en `AGENTS.md` y `CLAUDE.md`;
  - `scripts/` y `.github/workflows/`.
- **El pipeline de release:**
  - `release-pr.yml`, manual y con `dry-run`, calcula la versión con `scripts/release.ts` y abre una PR `release/v<versión>`. Sin tags `v*`, la primera versión es la de `package.json`.
  - Al integrar esa PR, `release.yml` compila con bun para `linux-x64`, `linux-arm64`, `darwin-x64`, `darwin-arm64` y `windows-x64`, prueba solo el `--help` de `linux-x64`, genera `SHA256SUMS.txt` y crea el tag y la release con `gh release create` sobre el commit del merge.
  - Nunca ha corrido, porque no hay remoto.
- **La ventana por defecto del adaptador:** 128.000 en `harness`; 4.096 en el lab desde la parte 3.

**El entorno del autor** (2026-11-30): Ollama 0.40.18 con `qwen3:8b`: 8,2B, Q4_K_M, 5,2 GB y ventana máxima de 40.960. Tiene las capacidades `tools` y `thinking`, con el razonamiento activo por defecto, y no trae `num_ctx` propio, así que manda `OLLAMA_CONTEXT_LENGTH`. Por la API compatible, el razonamiento llega en el campo `reasoning`: contestar «hola» costó 123 tokens de salida, casi todos de razonamiento.

**GitHub:**

- El lab tiene una sola issue, la #4 («El total del carrito no redondea a céntimos»), abierta. La parte 6 la usó 10 veces con `qwen2.5:7b` y hubo commit en una.
- La CLI de Harness, la plataforma comercial de CI/CD, instala un binario `harness` en `~/.local/bin`, el directorio donde la parte 6 puso `github-mcp-server`.

## Goals / Non-Goals

**Goals:**

- Que el lector vea cada parte de la serie a través de un comando de la interfaz, en una sesión real, y reconozca el menú de `/` como el índice de la serie.
- Que la tesis se sostenga con lo que pasa en el recorrido: lo nuevo de la interfaz es decidir cuándo.
- Que el lector acabe con el binario 1.0 instalado y lo use sin interfaz desde un script, con un registro que diga la verdad sobre quién decidió.
- Que la lista de carencias del post 1 quede cerrada, y la que no se cierra, dicha.

**Non-Goals:**

- Explicar el replay, las evals, ToolSearch, los recursos, prompts y OAuth de MCP o el proveedor de Anthropic. Entran en la 1.0 y el post solo los enumera.
- Comparar modelos o justificar `qwen3:8b`.
- Un CI de ejemplo, salvo que se ejecute de verdad.
- Renombrar el repositorio o bautizar la herramienta.
- Firmar los binarios o publicarlos en un gestor de paquetes.

## Decisions

**La tesis.** «La interfaz no añade capacidades: muestra lo que el harness ya tenía y te deja manejarlo.»

- **El contraargumento**, que el post asume en su sección 6: la TUI trae turnos automáticos cuando acaba una tarea en segundo plano, interrumpir sin salir del proceso, `/fork n` y el cambio de modelo a mitad de sesión.
- **La respuesta:** todo eso controla mecanismos que ya existían (los avisos de las partes 5 y 7, el fork de la 8 y la compactación de la 3). Lo que añade la interfaz es que decides tú cuándo.
- **Alternativas descartadas:**
  - «Todo lo demás es el harness», la idea de la parte 2: no sobrevive a que el propio post cambie de modelo para que el recorrido salga bien sin poder justificarlo;
  - «Sin nadie delante, solo queda lo que decidiste antes»: descansaría en el modo sin interfaz, que es un ejemplo corto del cierre.

**El mapa: cada comando, una parte.** Comprobado en `harness`:

| Comando | Parte |
| --- | --- |
| `/context`, `/compact`, `/clear` | 3, contexto |
| `/mode` y las preguntas de permiso | 4 y 5; el modo `plan`, 7 |
| `/tasks`, `/stop` | 5 y 7, segundo plano |
| `/skills`, `/mcp` y cada skill como comando | 6, extensibilidad |
| `/agents` | 7, subagentes |
| `/sessions`, `/resume`, `/fork n` | 8, sesiones |

La parte 2 no tiene comando: es el flujo de eventos que dibuja la TUI. `/model` y `/models` entran como mecánica, no como elección de modelo.

**El cambio de modelo, en pantalla y sin justificar.** El recorrido arranca con el modelo de la serie, lista el catálogo con `/models` y cambia con `/model qwen3:8b`. Después, la consulta `jq` de la parte 8 enseña los dos `meta`.

- **La regla de la serie cambia:** entra la mecánica de cambiar de modelo; los criterios para elegirlo siguen fuera, en el post propio de trabajo futuro.
- **Alternativas descartadas:**
  - contar el cambio como algo que el harness tiene que absorber, el razonamiento, con una sección propia: el autor no quiere justificar nada;
  - decir el motivo («con `qwen2.5:7b` no salía»): es comparar modelos y le da el mérito al modelo.

**La tarea: una issue nueva de gastos de envío.**

- **La regla de negocio:** un importe fijo por debajo de un umbral y envío gratis desde el umbral. La issue fija las cifras y el orden respecto al descuento y al IVA, para que los tests no sean ambiguos. Es una regla de la tienda de juguete, sin afirmaciones fiscales.
- **La issue la crea el autor, o se crea con su visto bueno**, desde la cuenta `pmeleroa`. La #4 no se toca.
- **La tienda gana un `package.json`** con `vitest` como dependencia de desarrollo y un script `test`. La copia de la demo se instala antes de arrancar el harness (`npm install`, fuera de él), y los tests corren dentro del sandbox sin red, cosa que se comprueba en 2.1. El README de la demo deja de decir que no tiene `package.json`.
- **Alternativas descartadas:**
  - el propio lab: 9.795 líneas, demasiado para dar por hecho que un 8B lo hace bien;
  - un proyecto nuevo: pierde la continuidad;
  - la #4: un arreglo de una línea, que además invita a comparar con el 1 de 10 de la parte 6;
  - un desglose del pedido con redondeo: el mismo riesgo de comparación;
  - el IVA por tipo de producto: lo más difícil para un 8B.

**Qué entra en el lab: todo `harness`, en un solo tag** (decisión del autor). Va en una rama desde `a37f1e1`.

- **Lo que cuenta el post:**
  - la TUI y sus comandos;
  - `/model` y `/models`, con la capa de settings de usuario;
  - `restoreFinished`, `readTasks`, `summarizeSession`, `/resume`, `/sessions`, `/fork n` (con `dropPrompts`), `/tasks` y `/stop`;
  - `/agents`, el consumo de los subagentes en el pie y su sección de `/context`;
  - los turnos `quiet` y `onNotify`;
  - el modo sin interfaz;
  - el razonamiento.
- **Lo que la 1.0 trae sin contarse:**
  - el proveedor de Anthropic, con su SDK;
  - ToolSearch;
  - los recursos, prompts y OAuth de MCP;
  - el replay (`harness replay`) y `evals/`;
  - `env.ts`;
  - `scripts/` y los workflows.
- **`context/builder.ts` no entra duplicado.** Se reconcilia con `src/context/instructions.ts` en un solo constructor del system prompt, que lee `AGENTS.md` y, por compatibilidad, `CLAUDE.md`, con las raíces de `.claude/agents` que tenga `harness`.
- **Las piezas de marca entran sin destacarlas** (decisión del autor). El post las enumera de forma neutra entre lo que trae la 1.0, y ni el post ni el README del lab las presentan como referencia. El README de la 1.0 no copia la presentación del README de `harness` que compara con productos comerciales.
- **El prompt posicional se mantiene** junto a `-p`, para que la forma de las partes 2 a 8 siga valiendo. Si el posicional es `models` o `replay`, gana el subcomando, como en `harness`. Lo cubre un test.
- **Alternativa descartada:** dos tags, `parte-9` con lo que cuenta el post y `v1.0.0` encima, como tag sin post. Respetaba la regla de que el lab solo avanza con el post. El autor prefirió un solo tag: la última parte es la GA. `openspec/config.yaml` lo registra como excepción para el último tag.

**La capa de settings de usuario (`~/.harness/settings.json`).** Entra con `/model` y trae lo que tiene en `harness`: modelo, proveedor, permisos, sandbox, servidores MCP y hooks, más `mcp.readOnly` y las raíces de usuario de skills y subagentes, la convergencia que `config.yaml` dejaba sin parte asignada.

- **Por qué hay que protegerla:** esta capa puede abrir el sandbox y activar `bypass`, cosa que el settings de un proyecto no puede. Si el agente pudiera escribirla, podría darse permisos a sí mismo.
- **Cómo se protege:** la protección de la parte 8 se amplía de `~/.harness/sessions` a todo `~/.harness`. Una `deny` integrada de escritura gana a cualquier `allow` y a `bypass`, y la ruta va entre las ocultas del sandbox, así que Bash y los servidores MCP no la ven. `/model` la escribe el propio harness, no una herramienta del agente.
- **Lo cubren tests:** la `deny` en `bypass` y la ruta oculta.
- **Alternativa descartada:** proteger solo `settings.json`. Dejaría fuera las raíces de usuario de skills y subagentes, que también deciden lo que el agente puede hacer.

**El razonamiento** (decisión del autor). El adaptador lee `reasoning` y `reasoning_content` y emite `thinking_delta`.

- **En la TUI:** se muestra mientras llega, atenuado.
- **En el transcript:** se guarda en un registro propio que `readMessages` pasa por alto, así que retomar no lo carga y nunca se reenvía al modelo. Es la tesis de la parte 8 aplicada a un dato nuevo: todo se guarda, no todo se restaura. El replay de `harness` pasa por alto los tipos que no conoce, así que sigue siendo compatible.
- **En `usage`:** cuenta como salida, como ya hace.
- **Es una diferencia del lab por delante de `harness`.**
- **Alternativas descartadas:**
  - solo mostrarlo, como `harness`: choca con el «todo se guarda» de la parte 8;
  - ni mostrarlo ni guardarlo, como hoy: el lector ve pausas sin saber por qué.

**Una pregunta que nadie puede contestar.** El `approval` deja de decir `origin: "user"`.

- **Propuesta:** `origin: "unattended"` (el nombre se cierra en 1.4), sin `answer`, con el `reason` de la pregunta del motor.
- **Al modelo** se le dice que no hay nadie que apruebe, que no lo reintente con otra herramienta y que acabe con lo que pueda e informe de lo que necesitaba permiso.
- **Lo cubre un test:** sin terminal, ningún `approval` tiene `origin: "user"`.
- **Es una diferencia solo del lab:** `harness` no tiene `approval`.
- **Alternativas descartadas:**
  - `origin: "policy"`: no decidió el motor, que preguntó;
  - dejar `user`: el registro miente.

**La ventana.** En Ollama la fija el servidor (`OLLAMA_CONTEXT_LENGTH`) para todos los modelos, porque `qwen3:8b` no trae `num_ctx`. El harness la conoce por `--context-window`, que tiene que coincidir.

- **Con `/model` y sin ventana fijada**, el lab vuelve al defecto del adaptador (4.096), porque el catálogo de Ollama no la trae. La demo la fija.
- **La eligen los pilotos.** Tiene que dejar sitio al razonamiento y hacer aparecer la presión de contexto en una sesión larga. Propuesta de partida: 16.384, que da una reserva de 4.096.
- **Alternativas:**
  - 8.192, la de la serie: la reserva de 2.048 tokens, razonamiento incluido, puede cortar turnos con `max_tokens`;
  - 40.960, el máximo del modelo: la presión de contexto no aparecería y pide más memoria.

**El recorrido** (demo principal). Va en el contenedor de verificación de las partes 5 a 8, con Ollama, `qwen3:8b` y la ventana de los pilotos. Es una sesión en la TUI, en modo `default`, sobre una copia de la tienda con su propio git, como en la parte 8. Estos son los momentos, en el orden en que los pida la tarea:

1. Arrancar con el modelo de la serie, `/models` y `/model qwen3:8b`.
2. Leer la issue por MCP; `/mcp` enseña el servidor.
3. `/mode plan` y planificar a partir de la issue sin tocar nada.
4. `/mode default` e implementar, con las preguntas de permiso en la TUI.
5. Los tests en el sandbox. Si encaja, en segundo plano, con `/tasks` y el turno automático cuando acaban.
6. `/context`, con la ventana llenándose y, si llega, la compactación.
7. El commit, con la skill y el hook.
8. Salir y retomar desde `/sessions` o `/resume`, y `/fork n` si encaja.
9. El transcript leído con `jq`: los dos `meta` del cambio de modelo, los `approval` y el razonamiento guardado.

Cada parte aparece porque la tarea la necesita. Un `explore` solo entra si la tarea lo pide: en una tienda de 45 líneas no se fuerza.

**Cómo se cuenta que lo hace bien** (la regla de la parte 8):

- los pilotos para ajustar la tarea y el prompt se declaran con su número;
- la sesión publicada no se repite para elegir;
- los intentos fallidos se publican tal como salieron;
- si la sesión no enseña algo, se registra y se pregunta al autor antes de repetirla.

**Las pantallas como texto** (decisión del autor).

- **Captura:** la sesión corre en una pty con un driver, como en la parte 8, y un emulador de terminal (`pyte`) toma el estado de la pantalla en cada momento.
- **Publicación:** cada pantalla va como bloque `text`, en el post y en `examples/salidas/`, un fichero por momento.
- **Fidelidad:** se pierden los colores, y es aceptado. Nada se retoca: una pantalla es la del emulador en ese momento, como mucho sin las líneas en blanco del final, y el post lo dice.
- **Los scripts de captura** son herramientas del autor y quedan fuera del lab. `tasks.md` registra cómo se tomó cada pantalla.
- **Alternativas descartadas:**
  - capturas en WebP: el texto no se puede copiar ni buscar;
  - una grabación con reproductor: sería una dependencia nueva en `me-profile`.

**El cierre: la 1.0.**

- **El flujo, con un solo tag:**
  - la PR del lab, con `package.json` en 1.0.0, los workflows y los scripts, que integra el autor;
  - el workflow «Release PR», primero en `dry-run`, que abre `release/v1.0.0`;
  - el autor integra esa PR, y `release.yml` compila y crea el tag `v1.0.0` y la release sobre el commit del merge;
  - el tag `parte-9` se pone en ese mismo commit.
- **Las notas:** salen de toda la historia, porque no hay tags `v*` anteriores, y el autor revisa el cuerpo de la PR de release.
- **El binario se prueba de verdad antes de contarlo**, en un contenedor Linux limpio y sin Node: descarga de la release, `sha256sum -c` contra `SHA256SUMS.txt`, `--version`, una tarea sin interfaz en la tienda con bwrap y la TUI en una pty. El `--help` del workflow no basta: bun tiene que empaquetar el wasm de tree-sitter, el SDK de MCP e Ink.
- **Plataformas:** el post da comandos para Linux x64 y arm64, y para Windows la referencia a WSL2. Los demás binarios están en la release.
- **El choque con la CLI de Harness:** una línea en el post, con el comando de instalación (pregunta abierta).
- **El modo sin interfaz:**
  - una ejecución en la tienda con `-p` o stdin, sin terminal, con reglas `--allow` para lo que tiene que pasar y `--output-format stream-json` leído con `jq`;
  - después, los `approval` del transcript: ninguno con `origin: "user"`, y las preguntas sin respuesta con su origen nuevo;
  - el post dice «scripts», y «CI» solo si se ejecuta en uno.
- **Lo que trae la 1.0 sin contarse:** una lista corta en el cierre, con enlace a las notas de la release. Lo que tendrá post propio se declara pendiente, sin fechas.

**La lista del post 1, cerrada.**

- **Ventana de contexto:** parte 3.
- **Historial:** parte 2 dentro de una ejecución y parte 8 entre sesiones.
- **Contexto propio:** partes 2 y 3.
- **Salida estructurada:** parte 2, dentro del contrato de herramientas.
- **Herramientas:** partes 2, 4 y 5.
- **MCP:** parte 6.
- **Bucle agéntico:** parte 2.
- **Seguridad:** permisos y confirmaciones en la 4, registro en la 8, y prompt injection y fugas de secretos en la 5. La autenticación general no se cierra: en la 1.0 solo está el OAuth de MCP, que la serie no ha contado.
- **Integración:** parte 9.

**Estructura del post.**

1. **Apertura,** sin encabezado: la necesidad (cada pregunta es un proceso, y el harness lo tiene todo pero no se ve ni se maneja mientras trabaja), la última carencia del post 1 y la tesis en negrita, con el enlace a la parte 8.
2. **Prerrequisitos y clonado:** lo de la parte 8, `qwen3:8b`, el token de GitHub de la parte 6, la referencia a WSL2 y `git clone --branch parte-9`.
3. **Pulsa `/`:** el menú como índice de la serie, con el diagrama.
4. **Cómo está hecha:** la TUI como un consumidor más de los eventos que el bucle emite desde la parte 2, y el aprobador que pone la interfaz, con extractos del tag.
5. **El recorrido:** la issue de los gastos de envío de principio a fin, con cada comando en su momento.
6. **Lo que sí añade: decidir cuándo.** El contraargumento, respondido con lo que pasó en el recorrido.
7. **Llévatelo puesto:** el binario 1.0, el modo sin interfaz con el arreglo del `origin` y lo que trae la 1.0 sin contarse.
8. **La lista del post 1, cerrada.**
9. **Lo esencial:** la lista final, como en cada parte, más la deuda que no se promete (red con allowlist de dominios y `maxTokens` configurable) si cabe.

**Diagrama.** Va en JSX con estilos en línea, las variables del sitio y `aria-label`, y se revisa a 390 y 1440 px. Es el menú de `/` con cada comando junto a su parte y el enlace a su post. Si cabe, una segunda figura con el bus de eventos y sus tres lectores: la TUI, el texto y `stream-json`.

**Reglas de la serie:**

- listas de una línea por punto, sin sublistas;
- comandos para Linux con la referencia a WSL2;
- ni productos comerciales como referencia del asistente, ni ángulo corporativo, ni justificar la ejecución en local;
- ningún debate de elección de modelo: `/model` y `/models` como mecánica;
- extractos y enlaces contra `parte-9`, y el binario contra la release `v1.0.0`.

**Tamaño y orden de recorte.** El objetivo es acercarse a las partes 4 a 8 (29 a 32 KB), con un margen hasta unos 36 KB por ser el cierre, que el autor confirma en 4.2. Si se pasa, se recorta en este orden:

1. Los extractos largos pasan a enlaces al tag.
2. «Cómo está hecha» se queda en la figura del bus y un extracto.
3. Lo que trae la 1.0 sin contarse pasa a una frase con enlace a las notas de la release.
4. Los momentos del recorrido que no aportan una parte nueva.

Nunca se recortan el mapa, «Lo que sí añade», el binario con el modo sin interfaz y su arreglo, ni la lista del post 1.

**Imagen destacada.** Se pregunta al autor en el apply. Si la aporta, va en WebP 1600×900 en `public/images/blog/<slug>.webp`, servida desde `public/` como las demás porque es también el `og:image`. Si no, se usa el placeholder de marca.
- **Decisión del autor (2026-12-07):** aporta la imagen, un WebP de 1600×900 (138 KB), que va como `image` del frontmatter: `public/images/blog/nada-nuevo-todo-a-la-vista.webp`. Sustituye al placeholder de la cabecera, la tarjeta de `/blog` y el `og:image`/`twitter:image`; el `alt` de la cabecera lo pone la plantilla (el título del post).

**Imágenes en el cuerpo** (decisiones del autor en el apply, 2026-12-01). Dos imágenes del terminal dentro de «El recorrido»: la pregunta de permiso del primer cambio, tras el plan, y la salida entera de `/context`, tras su bloque de texto. La cabecera, la tarjeta y el `og:image` llevaban el placeholder hasta el 2026-12-07; ese día el autor aportó la imagen destacada (ver «Imagen destacada»).

**Ampliación (2026-12-07): toda pantalla de la TUI va como imagen.** El autor pidió que todo lo que se pueda mostrar como captura de la TUI se muestre con imagen y no con texto, y cerró tres decisiones: el contenido de cada imagen va **solo en su `alt`** (sin enlace a la captura en texto), cada imagen enseña **las filas justas** de su momento, y esto es una **ampliación de este change**, no uno aparte. Esto sustituye lo anterior («no sustituyen a las pantallas en texto»): las pantallas de la TUI pasan de bloque `text` a imagen con colores, y los bloques `text` se quedan solo para lo que no es la TUI (las consultas `jq` y la ejecución sin interfaz con `stream-json`) y para el código.
- **Qué pasa a imagen (8 nuevas):** el menú de `/` (`interfaz-0-menu`), `/models` y `/model` (`interfaz-1-modelo`), la pregunta de permiso del MCP (`interfaz-2-issue-pregunta`), el `Edit` fallido y el «no» con motivo (`interfaz-4-motivo`), el aviso de la tarea fallida (`interfaz-5-aviso`), la compactación (`interfaz-5-compactar`), el commit (`interfaz-7-commit`) y `/fork` con `/sessions` (`interfaz-8-fork`).
- **Qué se quita:** el bloque de texto de `/context`, que ya está entero en su imagen.
- **Método y formato:** el mismo de las dos primeras (fotograma de `out.log` que coincide carácter a carácter con su captura, xterm.js, marco de ventana, WebP de 1600 de ancho con `width`, `height` y `loading="lazy"`), con las filas justas de cada momento y el pie diciendo cuántas de las 60 filas son. Sin ejecuciones nuevas.
- **Accesibilidad:** al no haber texto ni enlace a la captura, el `alt` transcribe la pantalla entera, literal en lo que sale (comandos, rutas, cifras).
- **Consecuencias:** la frase del post sobre las pantallas («Las únicas excepciones son dos imágenes…») se reescribe; «cada extracto existe literalmente en el tag» deja de aplicar a las pantallas de la TUI, y se comprueba que cada imagen coincide con su captura de `examples/salidas/` del tag; Q01 a Q05 se repiten (en móvil el texto de las imágenes es pequeño, y por eso las filas justas).
- **Riesgo:** ninguna imagen debe mostrar rutas del autor; las capturas ya usan `/home/lector/`, y el menú y `/sessions` se comprueban.
- **Origen:** fotogramas de la sesión publicada, no ejecuciones nuevas. xterm.js reproduce la salida en bruto que guardó el driver (`out.log`) hasta el final del fotograma (`ESC[?2026l`) cuya pantalla coincide carácter a carácter con la captura (`08-pricing-pregunta` y `24-context`), a 100×60 como la demo. Se muestran 24 y 48 de sus 60 filas, en un marco de ventana con los colores del sitio, y cada pie lo dice.
- **Formato:** WebP de 1600 de ancho en `public/images/blog/`: `nada-nuevo-todo-a-la-vista-permiso.webp` (1600×900, 64 KB) y `nada-nuevo-todo-a-la-vista-context.webp` (1600×1644, 99 KB), servidas desde `public/` como el resto de imágenes del blog; la columna del artículo mide 760 px, así que 1600 cubre pantallas 2x. `width` y `height` en cada `img` para no mover el contenido, y `loading="lazy"`.

**Serie y configuración** (grupo 5 de `tasks.md`):

- **El yaml de la serie:** el título y el resumen de la parte 9.
- **`openspec/config.yaml`, entrada de la serie:**
  - el post 9, su change y el commit con `parte-9` y `v1.0.0`;
  - la serie, cerrada;
  - la regla de modelos reescrita;
  - la excepción del último tag a la regla de que el lab solo avanza con el post;
  - las diferencias del lab con `harness`, que ya están en la 1.0, y qué pasa con `harness` (pregunta abierta).
- **`openspec/config.yaml`, otras entradas:**
  - la serie de evaluación: el replay y las evals están en el lab desde `v1.0.0`;
  - el post de OAuth de MCP: el código está en la 1.0;
  - el post de elegir modelo: la mecánica ya existe y los criterios siguen siendo suyos.

**Ramas, tags y release.**

- **En este repositorio:** `feat/add-interface-integration-post`.
- **En el lab:**
  - una rama desde `origin/main` (`a37f1e1`, tag `parte-8`) con la parte 9 y la GA: código, tests, README, documentación, `examples/salidas`, workflows y scripts, con la versión en 1.0.0;
  - la PR de esa rama y la PR de release que abre el workflow, integradas por el autor;
  - el tag `v1.0.0` y la release los crea el workflow, y `parte-9` se pone en el mismo commit;
  - los tags `parte-2` a `parte-8` no se tocan.
- **Cuenta:** el push y las PR van con `pmeleroa`. El merge lo hace siempre el autor.

## Risks / Trade-offs

- **[El recorrido no sale con `qwen3:8b`]** → Pilotos declarados. Si la sesión publicada no enseña algo, se registra tal cual y se pregunta al autor antes de repetir. Las garantías no dependen de la demo: las cubren los tests.
- **[El razonamiento agota la reserva y corta turnos con `max_tokens`]** → La ventana de los pilotos (propuesta de 16.384) y medirlo en ellos. Si sigue cortando, se registra y se pregunta al autor.
- **[La TUI no se deja capturar con fidelidad]** (Ink redibuja la pantalla y el emulador puede no entender alguna secuencia) → Se pilota la captura antes de la demo. Si no sale, se pregunta al autor antes de pasar a imágenes.
- **[El pipeline de release nunca ha corrido]** → Primero el `dry-run`. Antes de la release real, se compilan los binarios de Linux con bun en local y se prueban en el contenedor. Si bun no empaqueta algo, se arregla antes.
- **[El CI en GitHub y el sandbox]** → La primera ejecución del CI en el lab puede saltarse o fallar en los tests de bwrap en los runners de GitHub. Se registra y se arregla en la PR, antes de la release.
- **[Las notas de la primera release listan toda la historia]** → El autor revisa el cuerpo de la PR de release antes de integrarla.
- **[Un solo tag mete en `parte-9` piezas que el post no cuenta]** → El cierre las enumera, y `config.yaml` registra la excepción, aceptada por el autor.
- **[El binario choca con la CLI de Harness]** → Una línea en el post, con el comando de instalación.
- **[Las piezas de marca]** → Entran sin destacarlas. El post no nombra `CLAUDE.md`. El proveedor solo aparece en la lista neutra de lo que trae la 1.0, y la comprobación de 4.3 lo tiene en cuenta.
- **[La capa de usuario abre una puerta]** → La `deny` integrada y la ruta oculta para todo `~/.harness`, con tests.
- **[La issue nueva es pública]** → Visto bueno del autor, creada desde `pmeleroa`.
- **[Datos privados en las pantallas y las salidas]** (la TUI enseña rutas en su cabecera y el transcript lo guarda todo) → Contenedor con rutas neutras y el escaneo de 2.5, que incluye el token de GitHub.
- **[Los tests de `bash.test.ts` que ya fallan en el contenedor arm64]** → Se registran como preexistentes, como en las partes 6 a 8.
- **[Tamaño del post]** → El orden de recorte de Decisions.

## Migration Plan

- **Post:** `git revert` del commit en `me-profile`, o fijar `draft: true`.
- **Lab:** los tags y la release quedan publicados. Retirarlos es decisión del autor, y borrarlos rompe enlaces y descargas.
- **Lo que el lector deja en su máquina:** `~/.harness/settings.json`, las sesiones y el binario en `~/.local/bin`. Se borran a mano, y el post dice dónde están.
- **`harness`:** no cambia en este change.

## Open Questions

- **Slug** (tarea 4.1). Propuesta: `nada-nuevo-todo-a-la-vista`.
- **Tags del post** (tarea 4.2). Propuesta: `harness`, `interfaz`, `integracion`, `llm-local` y `ollama`.
- **La issue** (tarea 1.11): las cifras y el orden respecto al descuento y al IVA, con el visto bueno del autor.
- **El nombre del origen** de una pregunta sin nadie que conteste (tarea 1.4). Propuesta: `unattended`.
- **La ventana de la demo** (tarea 2.2): la deciden los pilotos.
- **El comando de instalación frente a la CLI de Harness** (tarea 4.2).
- **Qué pasa con el repositorio `harness`** cuando el lab sea su 1.0 (tarea 5.2).
