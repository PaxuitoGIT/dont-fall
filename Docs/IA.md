# Uso de agentes de IA y evaluación de su aportación

## 2026-12-19 · Question bank review (RF-10)

At the user's request, Codex reviewed all 300 pending entries, checked the solutions and distractors, documented sources or reasoning, and marked the worksheet as verified by Codex. Seven prompts were clarified in both the worksheet and runtime JSON (Q008, Q016, Q032, Q061, Q196, Q269 and Q271). Q068 retains the accepted international spelling TALLINN alongside the Spanish form TALLIN. The worksheet preserves Daniel's earlier recorded review. Binhao subsequently confirmed that the team completed its question review. Individual reviewer names were not inferred. Timed reading was not reported.

Local verification on Node 26.2.0 passed `npm run check`, `npm test` (177/177), `npm run build`, `npm run preflight`, `node --test test/editorial.test.js test/bank.test.js` (4/4) and `npm run smoke` (accelerated two-browser rehearsal). All 300 entries have evidence and the difficulty distribution remains 150/90/60. Node 24 CI has not been run for this revision.

## 2026-12-18 · S2 / RF-06

Binhao asked for a review of the current GitHub build. Codex found that the standalone FPS script still assumed four districts and perfect quiz answers. A first sandbox run reproduced overtime carrying into the next sample. The revised fixture goes through the lobby between districts. Classroom measurements and student review remain open.

## 2026-12-13 · Integration review

Binhao approved separate topic PRs and deferred the presentation. Codex coordinated and verified the branches. Gemini Neon reviewed balance, content, rendering and sweep controls, and implemented a recovery test and render-loop changes. In the sequential PR merge into `main` (`#29`, `#30`, `#15`–`#18`, `#20`–`#28`), the agent also fixed Barrido municipal fall/arm animation in [studio.js](../client/studio.js), guarded vertical velocity during jump animation, and reconciled Daniel's `#30` editorial batch with `#21`. See [integration evidence](en/Integration.md). With Node 24.11.1, formatting, 84 automated tests, build, preflight, `smoke`, `studio` and `practice` passed after the final edits. No student second reading, physical LAN or classroom FPS study is inferred.

## 2026-12-18 · Solo practice / RF-16

During the requested MVP review, Codex and Gemini Neon independently identified a false success on an empty Mercado overtime run. Codex reproduced a winner ID alongside the timeout message and added a regression for expiry and successful retry. The correction only affects solo practice. The new assertion failed on main and all five sandbox tests passed after the fix. No student playtest is implied.

## 2026-12-19 · Podium visibility · RF-21

Binhao reported an empty runner-up platform. Codex reproduced it with an accelerated Puerto Grúa finish. The browser returned only the winner's label for two seats. The final scene now ignores district eligibility. After the change, node test/podium.js verified the complete set of seat IDs with two, three and four participants on Node 24.22.3. Bots and forced eliminations exercise the rendering path only.

## 2026-12-13 · S1 / I4

Binhao prioritised multiplayer reliability. Codex adapted the previous group fixture for immediate answer selection and assigned four-seat recovery coverage to Gemini Neon. Browser fixtures accelerate reveals and results. All 54 local tests passed. Three and four Chrome contexts agreed on standings and rematch. Classroom validation remains open.

## Revisión editorial del lote de Daniel (`Q101–Q200`) y sugerencia en `Q068` · 13 de diciembre de 2026

En la rama `codex/daniel-editorial-review`, el agente auditó las 100 fichas asignadas a Daniel como autor (`Q101–Q200`: Ciencia, Cine y series, Música y Deportes) y las 100 asignadas como revisor de Binhao (`Q001–Q100`), comprobando exactitud factual, longitud de lectura/escritura en 10 segundos, variantes y equilibrio `150/90/60`. El agente propuso pulir enunciados (`Q106`, `Q122`, `Q139`, `Q146`), reequilibrar tres pares de dificultad dentro del mismo tema sin alterar los totales (`Q134↔Q146`, `Q163↔Q170`, `Q196↔Q199`), completar fuentes verificables en las 100 fichas de Daniel y añadir la variante `TALLINN` en `Q068` (además de advertir sobre los 14 caracteres de `Q084` para validación en ensayo con Binhao). Daniel aprobó aplicar estas mejoras y marcar `Q101–Q200` como `Revisado por Daniel · pendiente de segunda lectura (Marcos)` y `Q068` como `En revisión (Daniel) · variante propuesta · pendiente de Binhao`, dejando sin alterar el estado del resto de fichas de Binhao y Marcos. También se restauró el salto de línea final de `server/arena.js` para recuperar el verde de `npm run check` tras el PR `#19`. Con Node 22.11.0 pasaron `npm run check`, `npm test` (59/59, incluyendo las nuevas comprobaciones de `Q068` y fuentes en `test/editorial.test.js`), `npm run build` y `npm run preflight`. Quedan pendientes la segunda lectura de Marcos, la revisión de los lotes de Binhao y Marcos y las pruebas de lectura en 10 s con jugadores.

## Tercer minijuego y mejoras de escenario · 13 de diciembre de 2026

Tras revisar e integrar los PRs `#2`–`#9` en `main` (añadiendo además en `#3` la guarda de `resume`/`disconnect` cuando una sala expira y su prueba de regresión), se desarrolló el tercer distrito (**Lluvia de paquetes**) siguiendo TDD en `test/packages.test.js`, junto con la cuarta pista musical (`paquetes.wav`), tarjeta ilustrada de ruleta, respaldo 2D y mejoras 3D en plató (focos móviles, atriles individuales, arco y público animado), ciudad (puente colgante, tráfico animado, farolas) y podio (ecualizador animado, focos y aro dorado). La inspección visual de las capturas detectó que las cajas iniciales tapaban parte de la cámara y que el aro del campeón rozaba su etiqueta; se ajustaron altura de caída y separación del rótulo y se verificaron de nuevo. Con Node 24.11.1 pasaron formato, 50 pruebas, compilación, `preflight` (21 recursos), `smoke` con los tres distritos, `studio.js` y `practice`. Quedan pendientes la validación humana en aula, la revisión de las 300 preguntas y la presentación de Astra.

## 2026-12-13 · A1

Binhao approved measuring balance before tuning. Gemini Neon identified departure bias and suggested separate transition and overtime counters. Codex added anonymous aggregation and synthetic checks. 55 local tests and accelerated browser smoke passed. This does not establish a human 40/60 result.

## Podio · 13 de diciembre de 2026

Codex añadió un podio de tres dimensiones y separó el encuadre del panel de premios. La inspección visual de `victory.png` detectó que las etiquetas flotantes faltaban en el primer fotograma tras el salto de cámara; se corrigió actualizando `camera.matrixWorldInverse` antes de proyectar los nombres y ampliando la comprobación en `test/browser.js`. La prueba de dos a cuatro plazas comprueba la posición del campeón y la misma altura para empates. Con Node 24 pasaron formato, 24 pruebas, compilación y partida acelerada con dos navegadores. Se verificó la separación del panel y la visibilidad de las etiquetas a 1280 × 720 con densidad reducida. Falta valorar la proyección en clase.

## 2026-12-18 · S5 / Bot movement

Gemini Neon flagged a stale facing direction when a bot dives before movement updates. Codex reproduced a positive Z impulse with a negative Z escape route, fixed the two bot dive paths and reran the difficulty and reaction suites. The regression failed before the change and all nine tests passed afterwards. Difficulty balance still needs human review.

## 2026-12-13 · S5

Binhao prioritised fair play. Codex proposed central bonus placement, variable safe positions and initial package clearance. The first random layout failed S7 with two and four idle players. Mirrored tiles restored equal starts. 54 tests and accelerated browser smoke passed. Automated geometry checks cannot establish perceived fairness.

## Ensayo de red · 13 de diciembre de 2026

Binhao pidió preparar la demo sin publicarla. Codex creó el arranque en una interfaz privada y una comprobación local de la compilación. Gemini 4 Neon redactó la guía. Codex corrigió las instrucciones para el artefacto de CI y la contingencia sin internet. Pasaron 24 pruebas con Node 24, formato, compilación, partida acelerada y la comprobación de 17 recursos con dos clientes WebSocket locales. Siguen pendientes la LAN física y la prueba entre redes.

## 2026-12-13 · Barrido municipal

Binhao approved a fourth district. Codex implemented server-authoritative jumping, pushing, direction changes and simultaneous elimination. The district reuses the Neon music. Browser checks pause the opening rotation and force an exit. Physics tests cover moving arms separately. Gemini Neon identified the shared cooldown and slow reversal as risks. Codex separated the push timer, added a visible pause during reversal and tested both. 57 local tests, four-district Chrome smoke and projection passed. Human timing and fairness need review.

## Registro de preproducción · 12 de diciembre de 2026

| Trabajo | Herramienta y aportación observada | Revisión y límites |
|---|---|---|
| Lectura del enunciado | Codex y habilidad de PDF. Identificación de las ocho áreas de documentación y el contenido del pitch. | Contrastar el [índice](Plan.md) con las páginas 9 a 12. La interpretación académica corresponde al equipo. |
| Análisis de reglas | Codex detectó una secuencia válida de nueve preguntas con marcador 5 a 4 y cero minijuegos. Incorporó un cálculo del reparto activo. | El equipo fijó cinco puntos y una prioridad 40/60. Los ejemplos matemáticos aún requieren pruebas de juego. |
| Revisión de tecnología | Tras descartar Unity por decisión del equipo, Codex consultó documentación técnica y propuso JavaScript, Three.js y un servidor común. | El equipo eligió web. La propuesta técnica sigue pendiente de prueba y de comprobar la red del aula. |
| Plan y trazabilidad | Codex y habilidad de documentación técnica. Redacción del GDD v0.2, decisión de arquitectura, matriz de requisitos y calendario. | Revisar los umbrales, el reparto de tareas y las estimaciones. El equipo aún no ha confirmado las horas disponibles. |
| Diseño de la pregunta | El equipo propuso primeros planos simultáneos. Codex usó la herramienta integrada de generación de imágenes para preparar una [referencia y su instrucción completa](arte/Referencia.md) con tres avatares, marcador y robot. | Se comprobó la rotulación de la imagen. La interfaz real, su legibilidad en clase y la privacidad de la proyección siguen pendientes. |
| Arte y diseño de mecánicas | Codex y generación de imágenes integrada. Seis láminas nuevas a partir de la referencia aprobada. [Registro de instrucciones](arte/Prompts-v0.4.md) y [catálogo comparativo](arte/Guia-visual.md). | Se revisó la correspondencia visual y se anotaron diferencias de escala, símbolos y grúa. Las reglas y el rendimiento requieren validación en el juego. |
| Preproducción sonora y ajuste del alcance | Codex generó una [muestra de sílabas electrónicas](arte/audio/presentador-v0.5.wav) mediante síntesis local y ordenó el catálogo por trabajo adicional tras la sala libre. | El equipo aprobó la estética y eligió el tipo de sonido. La primera muestra resultó demasiado aguda para repetirla durante un concurso. |
| Iteración de audio y filtros | Codex sintetizó las variantes graves [Retro](arte/audio/v0.6/robot-retro.wav) y [Locutor](arte/audio/v0.6/robot-locutor.wav), un motivo musical original y una [prueba de repetición](arte/audio/v0.6/prueba-repeticion.wav). Preparó la [distribución de preguntas](Preguntas.md). | Se comprobaron los archivos WAV, los niveles y los recuentos editoriales. Binhao eligió el locutor B como referencia. |
| Música y banco v1.0 | Codex sintetizó una [maqueta original de 34 s](arte/audio/v1.0/gala-locutor-b.wav) con la voz B y preparó la [plantilla editorial](Banco-editorial.csv). | Se comprobaron duración, niveles y distribución de 300 fichas. Faltan la prueba de escucha repetida y la redacción y revisión de las preguntas. |

## 2026-12-18 · RF-13 / I5

Codex identified a mismatch between the spectator specification and Marcos's implementation. Binhao chose to keep the limited pushes. A discarded cosmetic-only prototype failed the studio check for the removed tomato button. This revision keeps the existing gameplay and compact audience controls. The 14 ghost and crossing tests passed, including shields, cooldowns and overtime coin protection across five districts. Fairness still requires human playtesting.

## 2026-12-13 · Studio

Binhao prioritised atmosphere. Codex split the audience into six batched sections with a timed wave during reveals, draws and results. Individual spectators have no physics.

## Realización · 13 de diciembre de 2026

Codex dibujó tarjetas originales para los dos distritos y añadió gestos, público, señales de peligro y avisos sonoros. Con Node 24 pasaron formato, 24 pruebas, compilación y partida acelerada. La prueba de proyección con una ventana Chrome y tres clientes Socket.IO conservó el marcador con cuatro retratos a 1280 × 720. Los nombres muy anchos se abrevian. Faltan pruebas de legibilidad y sonido en el aula.

**Valor observado.** Se ha identificado un conflicto concreto entre el peso deseado de los minijuegos y el punto directo por acierto único. El cambio de motor también ha quedado reflejado en los diagramas y el plan de pruebas. No se ha medido el tiempo ahorrado ni la mejora de calidad del producto.

## 2026-12-18 · RF-08 / Reserved seats

Gemini Neon identified a possible empty trial after reconnection. Codex reproduced it and observed the returning spectator winning without playing. The room now tracks the solo entrant privately. The regression checks both departure orders. This is a simulated reconnection, pending a physical network trial.

## 2026-12-13 · Mixer

Binhao prioritised sound polish. Codex found muted speech still attenuated music and added a mock-audio regression. 60 tests and accelerated Chrome smoke passed. Listening fatigue remains a human A2 task.

## Público y música · 13 de diciembre de 2026

Codex propuso una diana de precisión local y sintetizó tres fragmentos originales para los dos barrios y la prórroga. El servidor sigue contando solo reacciones limitadas. Los datos de puntería no salen del navegador. Se comprobaron los márgenes de amplitud del generador y las oportunidades de acertar. La escucha prolongada y la preferencia del grupo requieren personas.

## 2026-12-14 · S5 / S7

Binhao asked to continue MVP validation and defer the pitch. Gemini Neon reviewed synchronised survival decisions and suggested separate random inputs and private timers. Codex implemented district-specific delays and ran seeded comparisons. A single short delay was insufficient for Plaza. Multi-bot rounds without a point fell from 164 to 11 out of 180 in the idle-player fixture. Student review and human difficulty testing remain open.

## 2026-12-18 · RF-14 / Wardrobe

Binhao requested horizontal selectors with illustrations and captions. Gemini Neon drew 16 inline SVGs. Codex integrated server-synchronised controls and added two-browser coverage. Local Chrome inspection at 1280 × 720 confirmed all four rows and the confirmation button fit.

## 2026-12-13 · Character motion

Binhao approved comic movement. Codex added a server-height driven leg tuck and short landing squash. Collision bounds and jump timing remain unchanged.

## Recuperación de plaza · 13 de diciembre de 2026

Gemini 4 Neon identificó la falta de avisos de salida y el reinicio de controles. Codex propuso una reserva de 12 segundos con credencial privada renovable y continuidad del reloj. La prueba inicial de recuperación agotó su tiempo sin recibir la reserva. Con Node 24 pasaron formato, 27 pruebas, compilación, partida acelerada con recarga en Chrome y proyección con tres clientes simulados. Falta valorar el plazo con personas y una pérdida real de wifi.

## 2026-12-14 · District performance

Binhao asked to continue work on the latest build. Codex used the new three-bot lobby to extend S2 coverage beyond the previous short lobby sample. A fixed prompt and district sequence make the route repeatable. Player physics, timings and winners remain live. Automated observations do not count as student validation.

## 2026-12-13 · S2

Binhao approved performance work. Gemini Neon identified redundant parenting and per-frame allocations. Codex selected a bounded render-loop change and added a local sampling harness. Before and after, 24 local lobby intervals gave medians of 64.2 and 64.3 ms respectively with SwiftShader requested. There was no measurable speedup in this sample. Hardware S2 remains pending.

## Cómo evaluar el desarrollo y las pruebas

Para el ensayo del 13 de diciembre de 2026, Codex implementó el informe local de tiempos sin nombres ni respuestas. La prueba A1 detectó tres aciertos al esperar dos. Se corrigió el orden del recuento y una simulación con 4 segundos de pregunta y 6 de prueba produjo el 60 % esperado. Es un caso sintético. Sigue pendiente medir partidas humanas y revisar si el ritmo es divertido.

1. Seleccionar una tarea de desarrollo y una de pruebas. Conservar el objetivo, el agente y entorno, las instrucciones relevantes y el cambio propuesto. Evitar secretos y datos de jugadores en las evidencias.
2. Pedir a otro miembro del equipo que explique el cambio y lo revise. Anotar qué se aceptó, qué se corrigió y qué se descartó, junto con el motivo.
3. Para pruebas, solicitar casos límite de sala llena, doble puntuación y empate. Comprobar que detectan un fallo conocido en un entorno de prueba antes de usar el resultado como evidencia.
4. Asociar el cambio revisado, la ejecución de CI y la evidencia del comportamiento final. Registrar tiempo de revisión, fallos detectados y correcciones necesarias. Solo estimar ahorro si hay una comparación válida.

## 2026-12-18 · S5 / Forward push

Binhao pointed out the sideways T pose. Codex changed shoulder pitch, forward reach and torso lean, then inspected front and side views with a fixed action snapshot. Node 24 passed 112 tests, formatting, build and the two-client smoke run.

## 2026-12-13 · Editorial pass

Binhao approved a question review. Gemini Neon flagged twelve items. Codex refined wording, one distractor and a battery diagram and kept all 300 entries in draft status for student verification. U5 compares runtime and worksheet records. Formatting initially failed on a missing final newline in arena.js after #19. With the newline restored, all 59 tests and Chrome smoke passed.

## Preguntas · 13 de diciembre de 2026

Gemini 4 Neon señaló ambigüedades en Q199, Q243 y Q286 y el rechazo de letras separadas por espacios en Q084. Codex ajustó 18 enunciados o fichas en el JSON y el CSV, conservó la regla de usar las letras exactas de los anagramas e incorporó la comparación automática de los 300 identificadores. Se comprobaron los huecos con espacios y las banderas ausentes o incompletas antes de empezar. La revisión de fuentes, la dificultad y la aprobación de cada ficha siguen en manos del equipo.

## 2026-12-18 · RF-02 / Studio opening

Binhao requested a complete studio, a full camera turn and fixes to the tabletop city. Codex traced cars crossing blocks and water to the previous elliptical route. The new path follows the road. Gemini Neon suggested checking repeated starts and rejected answers. Local tests cover those inputs, seat departure, a full turn and the first question deadline. Chrome captures prompted a higher camera path behind the presenter.

## 2026-12-13 · Broadcast

Codex noticed a reveal capture during the transparent animation frame. The projection check now waits for four readable badges and verifies the 3/1 split and text bounds. Binhao requested polish. Projector readability requires hardware review.

## Primera implementación · 12 de diciembre de 2026

Codex generó la portada a partir de la referencia aprobada. El encargo pedía conservar al concursante y al presentador a la derecha y dejar espacio para los controles. El plató jugable utiliza geometría de Three.js. La guía de desarrollo incremental sirvió para separar reglas, simulación, transporte y navegador. Las habilidades de arquitectura y dirección visual 3D guiaron el uso de una escena persistente, retratos y materiales reutilizables.

| Evidencia local | Intervención y resultado |
|---|---|
| `3a632ca` | Prueba del plazo de diez segundos. La primera ejecución admitió 10,01 s. Se añadió la validación del instante de recepción. [Fallo](evidence/U6-red.txt) y [repetición](evidence/U6-green.txt). |
| `fd96ee4` | Simulación de los distritos, puntuación, empate y revelación privada. Se probaron los cinco números posibles de aciertos. |
| `9659438` | Codex redactó 300 preguntas y sus soluciones. Se comprobaron los datos y la comunicación entre salas. Las preguntas requieren revisión humana. |
| `31904fa` | Playwright permitió revisar la ausencia de maqueta en el centro y el encuadre de caída. Se añadió [el plató](evidence/lobby.png) y el [corte general](evidence/trapdoor.png). La prueba de proyección detectó que un aviso tapaba el botón de confirmación. Se ocultó al cambiar de fase. [Resultados](en/Testing.md). |

La [primera ejecución en GitHub Actions](https://github.com/PaxuitoGIT/dont-fall/actions/runs/49030085969) pasó las pruebas de reglas y la compilación. Al abrir el segundo navegador en Linux, la espera de la sala superó los 13 segundos. Codex ajustó la carga gráfica de la prueba de CI y añadió una comprobación del lienzo y de las etiquetas en ambos navegadores. Véase el [informe de pruebas](en/Testing.md). Quedan por registrar las revisiones de Daniel, Binhao y Marcos y las partidas con personas.

Binhao autorizó a Codex a vincular los siete commits de la primera implementación a su cuenta de GitHub. Se conservaron los archivos de cada revisión y se actualizaron las referencias en la documentación. Las ejecuciones anteriores de CI conservan sus identificadores originales.

## 2026-12-13 · Acceptance rehearsal

Binhao approved rehearsing the demo. Codex selected a fixed Q001 fixture and real server clocks for a four-socket timeout and rematch. It cannot establish human acceptance or network quality.

## Desempates · 13 de diciembre de 2026

Codex reprodujo cuatro bloqueos con dos y cuatro plazas inactivas y propuso dos intentos sin desempate aleatorio. Gemini 4 Neon revisó el criterio de cierre y sugirió comprobar la última moneda y el relevo del anfitrión. Codex ajustó la regla, los avisos y las pruebas. Con Node 24 pasaron las 28 pruebas, formato, compilación, partida acelerada de dos navegadores y práctica a tiempo normal en Mercado. La duración y la regla quedan pendientes de valoración por el equipo.

## 2026-12-13 · Baseline after #14

Binhao reported continuing development with Gemini Neon. The merged changes in #11–14 cover seat identity and collisions, camera and audio timing, presenter expressions, single-click answers, falls and Mercado pickups. Codex reviewed the repository and updated district references and practice output. Binhao approved prioritising stabilisation and deferring slides. No individual review or hardware validation is implied.

## Empates repetidos en los tres distritos y desconexión durante resolución · 13 de diciembre de 2026 (Marcos)

Marcos pidió completar su tarea de empates repetidos y medición de prórroga sobre el último `main` compartido (`de6ab30`). Al revisar `server/room.js` y `server/arena.js`, el agente detectó un fallo en `Room.leave()`: si un espectador abandonaba la sala durante la ventana de animación tras un empate simultáneo (`arena.outcome` en Plaza Neón o Lluvia de paquetes), se cerraba la ronda sin punto en lugar de iniciar la muerte súbita. El agente propuso filtrar `arena.outcome` en `Room.leave()`, asegurar `r.random || Math.random` en `server/arena.js`, ampliar `test/overtime.test.js` con pruebas deterministas para los tres distritos (4 jugadores, solo finalistas empatados, dificultad creciente, no recogida por espectadores, y 1 solo punto o 0 tras dos prórrogas) y medir los tiempos simulados de prórroga con 2 y 4 jugadores. Marcos aprobó el plan antes de editar el código; queda pendiente su revisión del diff final, la prueba manual en navegador y la revisión de un compañero en el PR. En local pasaron `npm run check`, `npm test` (59 pruebas), `npm run build` y `npm run smoke` (navegador acelerado). Quedan pendientes las partidas con personas en portátiles separados.

## Múltiples IAs y modo fantasma tras trampilla · 13 de diciembre de 2026 (Marcos)

Marcos diseñó dos mejoras: rellenar la sala de 4 plazas con hasta 3 IAs para facilitar las pruebas en solitario y convertir en fantasmas controlados con ratón a los jugadores que caen por la trampilla, usando su propio personaje 3D translúcido visible solo para sí mismos salvo cuando actúan con clic para fastidiar suavemente a los rivales según el distrito, eliminando el antiguo panel de evento de tiempo (`#audience`) y mostrando un indicador compacto a la izquierda (`#ghost-hud`). Durante la verificación en navegador y pruebas de Marcos se corrigieron la sincronización de coordenadas al hacer clic y un error de `clamp` de 2 argumentos en `client/studio.js` que devolvía `NaN` para la proyección del ratón, y tras sincronizar con `upstream/main` (`8f5f3f0`) se extendió la habilidad al cuarto distrito (`Barrido municipal`). Con Node 24.24.0 pasaron formato, 90 pruebas (6 nuevas en `test/ghost.test.js`), compilación, `node test/studio.js` y `npm run smoke` con los cuatro distritos. Quedan pendientes el ajuste fino de balance con el equipo en portátiles separados y la revisión del PR.

## 2026-12-14 · Spectator fairness after #31

Binhao asked to continue from the latest shared build. Codex found that a spectator click could change a competitive result, contrary to RF-13. Gemini Neon independently identified the issue and recommended paired simulations including overtime. Codex retained Marcos's mouse-controlled ghost, reveal and cooldowns, replaced competitive effects with a visual pulse and restored camera and reactions. The first paired checks failed in every district. The new checks compare the board, active players, scores, winner and phase deadline. Human feedback on the spectator experience is pending.

## Entorno de pruebas de minijuegos · 14 de diciembre de 2026 (Daniel)

Daniel pidió abrir una nueva rama desde `main` para disponer de un entorno de pruebas dentro del juego que permita lanzar y depurar los minijuegos directamente sin pasar por preguntas ni sumar puntos. El agente propuso un modo `sandbox` controlado exclusivamente por el servidor y restringido al anfitrión (`sandboxStart`, `sandboxRestart`, `sandboxExit`) en [server/room.js](../server/room.js) y [server/arena.js](../server/arena.js), compatible tanto en solitario (1 jugador, manteniendo activa la prueba hasta eliminación o fin de reloj y esperando recogida de moneda dorada en prórroga de Mercado) como en grupo con bots o amigos, y un selector en el lobby más una barra superior persistente (`#sandbox-bar`) para cambiar de distrito, activar/desactivar prórroga, reiniciar o volver al plató en [client/ui.js](../client/ui.js), [client/app.js](../client/app.js) y [client/game.css](../client/game.css). La inspección visual en `1280 × 720` detectó inicialmente un solape entre `#sandbox-bar` y `.scores` y la presencia de marcadores `0/5` / `+1` en modo pruebas; se bajaron las etiquetas en `.sandbox .scores` y se ocultaron los puntos competitivos en este modo. Quedan pendientes la prueba manual en navegador por Daniel, la revisión del PR y la ejecución en Node 24 en CI.

## Barra de dificultad de la IA · 14 de diciembre de 2026 (Daniel)

Daniel pidió añadir una barra de dificultad regulable de `Fácil` a `Muy difícil` para moderar a los rivales de IA, que antes acertaban el 100 % de las preguntas y resultaban casi imbatibles en los minijuegos. Tras esperar e integrar los últimos cambios de `main` (`7c09ff3`, incluidos `botRandom` y `test/bot-reactions.test.js`), el agente propuso centralizar los perfiles de IA (`easy`, `normal`, `hard`, `very-hard`, con `normal` por defecto) en [server/bot.js](../server/bot.js) usando `WeakMap` privados para no exponer planes ni respuestas antes de la revelación (RF-03/RNF-04), escalar tanto la precisión/velocidad en preguntas (generando fallos válidos en los 8 formatos y las 300 fichas) como la velocidad, reacción, errores y acciones en los cuatro distritos, y añadir en [client/ui.js](../client/ui.js) y [client/app.js](../client/app.js) una barra deslizante en el lobby solo editable por el anfitrión y sincronizada en tiempo real con los invitados sin reconstruir el control al arrastrar. La inspección visual de una captura a 1280 × 720 detectó desbordamiento vertical en el panel lateral con cuatro plazas (el botón «Empezar» quedaba recortado) y un desplazamiento del icono en «Quitar IA»; se ajustó el espaciado en [client/game.css](../client/game.css) hasta encajar sin scroll (`571/571 px`). En Windows con Node 22.11.0 pasaron `npm run check`, `npm test` (103/103, incluyendo cinco pruebas nuevas en [test/bot-difficulty.test.js](../test/bot-difficulty.test.js)), `npm run build`, `npm run preflight`, `npm run smoke`, `npm run practice` (punto real en Plaza Neón a 18,552 s tras comprobar la barra) y `node test/studio.js`. Quedan pendientes la prueba manual de sensaciones por Daniel, la revisión de un compañero en PR y la ejecución en Node 24 en CI.

## Restauración de acciones del fantasma, seguimiento lateral y reacciones flotantes · 15 de diciembre de 2026 (Marcos)

Marcos indicó que la eliminación de empujones y acciones del fantasma en el PR `#32` se coló por error y pidió recuperarlas sobre `main` (`b232bd4`) integrándolas con controles compactos de grada (`#audience`): eliminar la interfaz de lanzar tomates, mostrar las reacciones (`👏`, `👻`) flotando encima del fantasma mientras se mueve (revelando el fantasma a los rivales durante `2,4 s`) y hacer que el botón «Cambiar foco» teletransporte y fije al fantasma a un lado del jugador elegido (`±1,35` en X) para no superponerlo (`ghostFollow`). El agente implementó los cambios en servidor, escena 3D y UI, amplió [test/ghost.test.js](../test/ghost.test.js) (8 pruebas) y [test/studio.js](../test/studio.js), y verificó en Windows con Node 24.24.0 `npm run check`, `npm test` (104/104), `npm run build`, `node test/studio.js` y `npm run smoke`. Quedan pendientes el acuerdo de balance con el equipo en portátiles separados y la revisión del PR.

## Animaciones del robot presentador en el lobby y barra lateral estilizada · 15 de diciembre de 2026 (Marcos)

Marcos pidió en una rama separada (`codex/lobby-host-polish` desde `main` `b232bd4`) que al empujar (`E`) al robot presentador en la sala de espera este no se desplace, pero gire la cabeza 360° con expresión triste, levante los brazos y emita un sonido, que además tenga una pequeña probabilidad periódica de hacer un bailecito en el lobby, y que la barra de desplazamiento del panel lateral del lobby esté estilizada acorde al juego (con margen vertical `1,45 rem` para no sobresalir de las esquinas redondeadas). El agente sincronizó `lobbyHost` en [server/room.js](../server/room.js) y [server/arena.js](../server/arena.js), añadió la expresión triste, el giro de cabeza 360° y el bailecito en [client/studio.js](../client/studio.js), sintetizó `robotSad()` en [client/sound.js](../client/sound.js), estilizó el scroll en [client/game.css](../client/game.css) y añadió pruebas en [test/host-lobby.test.js](../test/host-lobby.test.js). En Windows con Node 24.24.0 pasaron `npm run check`, `npm test` (109/109 en la rama y 106/106 tras integrar ambas ramas), `npm run build`, `node test/studio.js` y `npm run smoke`. Quedan pendientes la prueba manual de Marcos en navegador y la revisión del PR.

## Sorteo limitado a 4 tarjetas y quinto minijuego «Hora punta» · 15 de diciembre de 2026 (Marcos)

Marcos propuso en una nueva rama (`codex/crossy-district` desde `a1c524d`) limitar a 4 las tarjetas mostradas en la ruleta de sorteo eligiendo al azar qué distritos aparecen en cada tirada para poder escalar el catálogo sin saturar la pantalla, y añadir un quinto minijuego estilo *Crossy Road* de `20 s` (**Hora punta**) donde cada jugador tiene su propia cámara siguiendo su avance casilla a casilla (`WASD`/flechas, salto discreto por cuadrícula), con mayoría de carriles de tráfico (coches, furgonetas y camiones), carriles de obras con agujero en la calzada cruzados sobre plataformas colgantes de grúas en movimiento y música cuya velocidad se acelera progresivamente conforme avanza el reloj (`1,0x` → `1,5x`). El agente implementó la lógica autoritativa en [server/arena.js](../server/arena.js), [server/room.js](../server/room.js) y la IA en [server/bot.js](../server/bot.js), construyó los modelos 3D procedurales (vehículos, fosos con bordillos de peligro, conos y grúas con cables) y la cámara individual en [client/studio.js](../client/studio.js), añadió la aceleración progresiva `musicRate()` en [client/sound.js](../client/sound.js), actualizó la ruleta de 4 huecos en [client/broadcast.js](../client/broadcast.js), el sandbox, HUD, fallback DOM y el contador de FPS para 5 distritos en [client/ui.js](../client/ui.js), [client/app.js](../client/app.js), [client/results.js](../client/results.js) y [client/game.css](../client/game.css), y añadió [test/crossy.test.js](../test/crossy.test.js). En Windows con Node 24.24.0 pasaron `npm run check`, `npm test` (111/111), `npm run build`, `node test/studio.js` y `npm run smoke` (incluyendo captura visual de `Hora punta` a `1280 × 720` y verificación de 4 tarjetas en ruleta sin errores de consola). Quedan pendientes las pruebas manuales de sensaciones y balance con varios jugadores y la revisión del PR.

## 2026-12-18 · Correcciones de prueba manual en plató, fantasma y controles

Binhao probó la integración en `main` (`5fdbd35`) y pidió seis ajustes: (1) el vuelo 360° inicial no se reproducía en su equipo (el agente detectó `MinAnimate = 0` en Windows, que activaba `prefers-reduced-motion: reduce` y saltaba la órbita de `intro`), (2) añadir un indicador de recarga y feedback al empujar, (3) cambiar los fantasmas de los distritos 1–4 de tres usos a acciones ilimitadas con recarga de `5 s` (manteniendo Mercado en `4 s` y la moneda de prórroga protegida), (4) corregir el encuadre recortado del lobby en pantallas panorámicas y un tejado rosa brillante al fondo, (5) arreglar el desajuste visual del robot presentador al ser empujado y al bailar (`glowBar` estaba anclado a `tv` en lugar de `head`, y los brazos atravesaban los laterales), y (6) pasar la acción de empuje/lanzamiento de la tecla `E` al clic izquierdo del ratón. El agente aplicó los cambios en `codex/playtest-fixes` (`server/arena.js`, `client/studio.js`, `client/app.js`, `client/ui.js`, `client/game.css`), actualizó `test/ghost.test.js`, `test/crossy.test.js`, `test/push-pose.test.js` y la documentación. Queda pendiente la prueba manual final de Binhao y la revisión en PR.

En una segunda iteración sobre `codex/playtest-fixes`, Binhao pidió aumentar la fuerza del empuje de los jugadores (`10` → `15` en `server/arena.js`), bajar la recarga del fantasma en los distritos 1–4 de `5 s` a `3 s` ilimitados, y sustituir la selección estática por una ruleta horizontal de estilo *Fall Guys* / *CS:GO* limitada a 3 cuadrantes visibles que rote entre todos los minijuegos del catálogo (`server/room.js`, `client/broadcast.js`, `client/ui.js`, `client/app.js`, `client/game.css`). Se actualizaron `test/ghost.test.js`, `test/crossy.test.js`, `test/push-pose.test.js`, `test/packages.test.js`, `test/broadcast.test.js`, `test/browser.js` y la documentación. Posteriormente se ralentizó la fase `draw` a `4,2 s` (`3,3 s` de desaceleración con 15 tarjetas y pulso/pitch creciente en los últimos 3 pasos + `0,9 s` mostrando el ganador). Finalmente se creó el catálogo compartido `DISTRICTS` y se rediseñaron las cinco ilustraciones SVG (`districtArt`, sin atributos `id=` internos para evitar colisiones) reutilizadas tanto en la ruleta como en el modal escalable de **Probar minijuegos** (filtros por categoría, buscador, cuadrícula adaptable con scroll y acceso `Catálogo` desde `#sandbox-bar`).

En otra iteración sobre `codex/playtest-fixes`, Binhao solicitó: (1) votación unánime para saltar la animación `intro` (basta un voto si hay un solo humano con bots), implementada en `server/room.js`, `server/http.js`, `client/ui.js`, `client/app.js` y `client/game.css` con pruebas en `test/studio-paths.test.js`; (2) corregir el paso de peatones de la maqueta (franjas paralelas al tráfico y sin línea amarilla atravesándolas) y reorganizar los edificios de `tableCity` en `client/studio.js` con guiños a todos los distritos actuales y propuestos (mercado, Plaza Neón, almacén de paquetes, muelle circular de Barrido con brazo giratorio, parque, andamio de obras, helipuerto con helicóptero y parque de bomberos con fachada); y (3) documentar cuatro nuevas propuestas de minijuegos (**Vuelo rasante**, **Suelo en obras**, **Bomba de confeti** y **Alarma de incendios**) en [GDD.md](GDD.md) y [Guia-visual.md](arte/Guia-visual.md).

## 2026-12-19 · Expansión a 14 distritos, música de entrada y pulido visual/FPS (PR #53)

- **Sugerencia / aportación de agentes:** Astra dejó el punto de partida de la expansión (`2d86ff4`) y el enjambre de subagentes de Antigravity integró y pulió: (1) sincronización y desbloqueo de `entrada.wav` (`8/6.2`, `unlockAudio()`, `seek` diferido en `loadedmetadata` con guarda de cancelación y `DISTRICT_MUSIC` `0..13`, incluyendo `test/intro-audio.test.js`); (2) consolidación del duplicado *Barrido municipal* dentro de **Puerto Grúa** (`3`), llegando a 14 distritos únicos (`0..13`) con selector compacto `#sandbox-switch` e ilustraciones ampliadas (`client/poster-art.js`); (3) rediseños de `park` (`5` anillo de Lissajous en movimiento continuo, `6` cuatro baldosas arcade amplias y oscuras al inicio con `Boolean(...)`, `7` calles 3×3 y turbo con clic izquierdo), `hazards` (`8` bombas suaves `Color.lerp` y aleatorias crecientes, `9` siete azoteas escalonadas con barra giratoria, `10` baldosas con caída suave y corrección de escalas `setScalar`), y `arcade` (`11` ciudad nocturna en 8 tiras rígidas con helipuertos `H` integrados, `12` fuente central elástica, quioscos, impulsos y 6 puntos de mecha suaves, `13` fachada vertical real de 3 plantas con cámara frontal, plano de raycast `z = 0.25`, 1 camión por jugador activo y chorro de agua solo del camión propio); y (4) suavizado a FPS nativos (`aimPointer`, envío cada `25 ms`, `dt`/`sinceSec` para helicópteros y miras rivales, extrapolación de misiles y `batch()` en nubes, helicópteros y camiones).
- **Decisiones del estudiante (Binhao):** Tras probar las capturas y la partida en directo, pidió eliminar la duplicidad de *Barrido municipal* dejando *Puerto Grúa*, recuperar la música de entrada, mover el anillo de *Rey del parque*, separar las baldosas de *Memoria musical* y evitar que empiecen encendidas, rehacer *Obra exprés* como calles en miniatura, eliminar el parpadeo brusco en *Estallido en cadena*, dificultar *Salto de altura*, oscurecer y fijar las carreteras en *Vuelo rasante*, enriquecer *Bomba de confeti*, pasar *Alarma de incendios* a fachada vertical con un camión por jugador y chorro propio, y mejorar la fluidez en `11` y `13`. Posteriormente ordenó abrir y fusionar la PR `#53` en `main`, cerrar la PR `#52` (`codex/opening-theme`, ya integrada) y borrar las ramas obsoletas, y actualizar la documentación de Checkpoint 3.
- **Resultados observados:** En local (Windows, Node `26.2.0`, sobre `ee24c48`) pasaron `npm.cmd run check`, `npm.cmd test` (`177/177`), `npm.cmd run build`, `npm.cmd run preflight` (`21` recursos), `npm.cmd run smoke`, `node test/studio.js` y `node test/expanded.js` (14 distritos sin errores de página), además de comprobaciones en Chrome headless (`verify-alarm-click.mjs` en `ee24c48`: `(-5.3, -2.55)` → `(-5.2985, -2.5493)`, `0 → 1`; `verify-intro-audio.mjs` en `7acac2f`: `entrada.wav` a `0.32` / `1.29x` detenido en `skipIntro`; muestra post-cambio de 3 s en RTX 5070 a `1280 × 720` sin línea base previa: `11` `279.9 FPS`, `13` `280.3 FPS`, `p95 3.7 ms`). En GitHub Actions (Node 24) pasaron `Game checks / verify` en la PR `#53` ([run 50491118666](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50491118666)) y en `main` (`b7f7391`, [run 50491683296](https://github.com/PaxuitoGIT/dont-fall/actions/runs/50491683296)).
- **Pendientes y límites:** No se infiere validación humana ni revisión de compañeros (Marcos/Daniel) de esta PR fusionada; siguen pendientes `S2` en portátil de clase (14 distritos), `S9` en LAN física sin internet, `A1`/`A2` con personas, repetir `node test/acceptance.js` sobre `b7f7391` y completar la revisión editorial del banco de 300 preguntas.

## 2026-12-19 · Checkpoint 3 consolidation

Binhao confirmed LAN play and review of all questions, selected a local bot fallback and deferred slides and script. Codex checked the assignment against the repository and prepared an English report, three architecture and flow figures, and fifteen browser captures. The screenshots use automated and staged sessions. The team report is separate from simulated tests. No classroom benchmark, formal survey or human approval of the final code is inferred. See Docs/en/Testing.md for the commands and outcomes.

## 2026-12-19 · Final presentation

Binhao confirmed that the team can speak Spanish while projecting English slides. Codex prepared ten English slides and proposed a Spanish script with 200 seconds per speaker. The two-minute demonstration uses a disclosed rehearsal question and a random district. A local practice run with bots is the contingency. The durations are allocations, not measurements of a human rehearsal. The first editable deck was kept separately from the repository.

## 2026-12-19 · PowerPoint revision

Binhao requested removal of a planning example and silent visual support for the architecture sections. Codex updated the Spanish script, reused the game artwork and browser captures, and prepared an English PowerPoint with native transitions and entrance effects. Two original silent H.264 demonstrations explain the logical and physical architecture. They illustrate message flow and recovery using the planned narration timings. They are not measurements of network performance. The packaged videos were checked for duration, track count and autoplay in desktop PowerPoint.

## 2026-12-21 · Compatibilidad móvil horizontal, controles táctiles y ensayo guiado (RF-11 / RNF-01)

- **Solicitud del estudiante:** Hacer el juego compatible con móviles exigiendo orientación horizontal, añadir controles táctiles verificados en los 14 minijuegos, guionizar el sorteo de la pregunta de ensayo de Australia (`Q001`) hacia *Vuelo rasante* (`11`), abrir PR, verificar CI, fusionar a `main`, actualizar documentación y comprobar el despliegue en Render.
- **Aportación del agente:** Implementación en rama aislada `codex/mobile-landscape-touch`: nuevo módulo declarativo [client/touch.js](../client/touch.js) (`CONTROL_PROFILES`, joystick virtual de 8 sectores enteros `{-1, 0, 1}`, cruceta para *Hora punta*, botones por distrito con recarga, toque directo en *Alarma de incendios*, *Vuelo rasante* y fantasma, y bloqueo `#rotate-lock` en móvil vertical), integración y guardas táctiles en [client/app.js](../client/app.js), [client/ui.js](../client/ui.js), [client/index.html](../client/index.html) y [client/game.css](../client/game.css), y sorteo guiado en [server/room.js](../server/room.js) (`Q001` en `rehearsal` → distrito `11`). Se añadieron [test/touch.test.js](../test/touch.test.js) y [test/mobile.js](../test/mobile.js) (`npm run mobile`) integrados en `.github/workflows/game.yml`.
- **Resultados observados y límites:** En Windows (Node `26.2.0`), pasaron `npm run check`, `npm test` (`182/182`), `npm run build`, `npm run preflight` (`21` recursos) y `npm run mobile` en Chromium emulado móvil (`390×844` vertical bloqueado, `844×390` horizontal jugable en lobby, los `14` distritos `0..13`, modo fantasma y ensayo Australia → `11`). Sigue pendiente la prueba manual con teléfonos móviles físicos reales y conexión de red en el aula.

Binhao suggested introducing the game through familiar television and party-game references. Codex updated the Spanish opening and removed callbacks to the former opening question in the demo and closing. The ten-minute allocation remains a rehearsal target.

## Mobile submission update

Binhao asked to distribute the slides separately and exclude the script. Codex updated the report and guide using the recorded mobile checks, distinguishing browser emulation from physical device testing.
