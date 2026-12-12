# Don't Fall! · Plan del proyecto y documentación

**Versión 1.0 · 12 de diciembre de 2026 · Primera base local**  
Equipo de desarrollo de tres estudiantes, Daniel, Binhao y Marcos. Presentaciones del 21 y 22 de diciembre. Se propone dejar la versión ensayada el día 20 para cubrir la primera fecha. Las horas disponibles y el reparto individual siguen por confirmar.

## Documentos del proyecto

La [primera ejecución](en/Testing.md) corresponde al código `5628a1c`. Las fechas de la tabla son la planificación original. El equipo parte de [main](https://github.com/PaxuitoGIT/dont-fall), propone mejoras mediante [forks y pull requests](../CONTRIBUTING.md) y registra las tareas y pruebas con ayuda de [AGENTS.md](../AGENTS.md).

El [GDD vigente](GDD.md) explica la experiencia de juego. La [guía visual](arte/Guia-visual.md) reúne las referencias y diez minijuegos ordenados por esfuerzo estimado. La estimación contempla Mercado a la fuga y Plaza Neón. La estética aprobada se mantiene. El siguiente índice organiza los ocho apartados de documentación del Checkpoint 3, página 10. Los documentos describen el diseño previsto. La validación con usuarios, los resultados y la publicación dependen del desarrollo.

| Entregable | Avance y evidencia pendiente |
|---|---|
| 1. [Caso de negocio](Caso-de-negocio.md) | Hipótesis y alternativas. Contrastar con jugadores. |
| 2. [Especificación de requisitos](Requisitos.md) | Historias, casos de uso y criterios propuestos. Cerrar excepciones. |
| 3. Plan de proyecto | Este documento. Acordar dedicación, responsables e hitos. |
| 4. [Arquitectura lógica](Arquitectura-logica.md) | Componentes y secuencia de ronda. Revisar frente al código. |
| 5. [Arquitectura física](Arquitectura-fisica.md) | Navegadores, servidor, datos y despliegue. Confirmar entorno de clase. |
| 6. [Informe de pruebas](Pruebas.md) | [Resultados iniciales y pruebas pendientes](en/Testing.md). |
| 7. [Guía de usuario](Guia.md) | Recorrido previsto. Añadir URL, controles definitivos y capturas. |
| 8. [Uso y evaluación de IA](IA.md) | Primeras decisiones documentadas. Añadir evidencias de programación y pruebas. |

También se entregan código fuente, diagramas, diapositivas y MVP. El enunciado reserva un 40 % para entregables y un 60 % conjunto para innovación, planificación, arquitectura, funcionalidad, documentación y presentación.

## Trabajo de los tres estudiantes

**Organización elegida por el equipo.** Primero se preparará aquí una versión funcional común para que los tres puedan ejecutarla, leer el código y probarla. Una vez validada la base, se repartirán ampliaciones por GitHub con revisiones cruzadas y CI/CD. El [repositorio privado](https://github.com/PaxuitoGIT/dont-fall) de Binhao ya tiene rama `main`. El juego estará en castellano. El código y los identificadores, la [documentación académica](en/Capstone.md), el [plan técnico](en/Technical-plan.md) y la presentación se prepararán en inglés.

El equipo parte de conocimientos básicos del grado de Ingeniería Informática. La primera sesión compartida debe permitir que cada uno arranque la base y explique el recorrido de una respuesta. Tras esa primera versión, los tres programan, revisan cambios de un compañero, escriben las pruebas de su parte y actualizan los documentos relacionados. Reparto inicial orientativo, intercambiable según experiencia y horas.

| Responsable propuesto | Trabajo y entregas | Dependencia |
|---|---|---|
| Daniel | Ampliar filtros, salas, control de desconexiones y pruebas de integración. Coordinar CI/CD y arquitectura física. | Contrato de eventos y reglas acordadas. |
| Binhao | Ampliar vestuario, animaciones, música, controles de audio y cámaras. Coordinar guía y demostración. | Estado de ejemplo y anclajes de los distritos. |
| Marcos | Añadir la segunda prueba, grada interactiva, premios y pruebas unitarias. Coordinar balance e informe de pruebas. | Interfaz común de inicio, actualización y resultado. |
| Los tres | Revisión de la base, interfaz de preguntas, [banco de 300 preguntas](Preguntas.md) revisado por parejas, validación del caso de negocio, registro de IA, diagramas y presentación. | Integración diaria con un único repositorio. |

## Calendario propuesto para diciembre de 2026

El desarrollo empieza tras cerrar el diseño con el equipo. Si se reduce el tiempo, conservar la prueba de extremo a extremo y el ensayo.

| Fecha | Paquete de trabajo | Criterio para darlo por terminado |
|---|---|---|
| 12 | Revisar alcance, condiciones de la demo, filtros, sonido, controles y tareas. | Se puede simular una ronda en papel y explicar todas sus salidas. |
| 13 | Base común de JavaScript, servidor, sala jugable, dos navegadores y primera prueba automática. | Los tres pueden arrancar el proyecto. Dos clientes se ven correr, saltar y empujarse. La CI comprueba una regla. |
| 14 | Pregunta privada de 10 s, revelación comentada, trampilla y Mercado a la fuga. | Base funcional para repartir. Dos clientes completan una ronda, ven el mismo punto y vuelven a responder. Los tres pueden reproducirla. |
| 15 | Abrir tareas y ramas por persona. Integrar Plaza Neón, maqueta, ruleta, cámara por distrito y primer despliegue. | Tres jugadores ven el mismo distrito desde equipos distintos y uno puede observar. |
| 16 | Vestuario, filtros por nivel y tema, victoria, estadísticas, premios y revancha. | Se puede completar un concurso a cinco y empezar otro. |
| 17 | Completar banco, ocho formatos, desconexiones, muerte súbita, sonido, música y grada. | Se han probado cuatro clientes, incluidos fallos, y se decide si cabe algún extra. |
| 18 | Congelar funciones y probar 2, 3 y 4 participantes por internet y LAN. | Se registran duración, reparto de tiempo, esperas, fallos y versión del código. |
| 19 | Corregir bloqueos, repetir pruebas, finalizar documentación y preparar diapositivas. | Se puede rastrear cada requisito a un resultado y cada afirmación de IA a una evidencia. |
| 20 | Ensayo completo, prueba en red y copia local. | Versión identificada en Git, acceso comprobado, vídeo de respaldo y presentación en 10 minutos. |
| 21 y 22 | Presentación. | Usar la versión ensayada. Evitar despliegues durante la demostración. |

## Base compartida y CI/CD

1. Acordar el nombre de los eventos, las fases de partida y un ejemplo de estado de sala. Crear después una base con cliente, servidor, reglas compartidas sin soluciones, contenido privado y pruebas.
2. Trabajar en ramas cortas y revisar cada cambio con otra persona. Mantener una rama de integración que los tres puedan ejecutar.
3. En cada solicitud de cambios y en la rama integrada, [GitHub Actions](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs) instalará las dependencias fijadas, validará preguntas, ejecutará las pruebas de reglas y de sala y construirá el cliente. Conservar los informes.
4. Si se elige [Render](https://render.com/docs/deploys), conectar la rama integrada y configurar el despliegue después de las comprobaciones de CI. Verificar que la nueva versión responde y acepta dos jugadores. Si falla, recuperar la última versión ensayada. La configuración aún no existe.

**Criterio para repartir el trabajo.** Con la misma revisión de Git en tres ordenadores, cada miembro debe poder arrancar el proyecto, crear o unirse a una sala y explicar cómo viajan una respuesta y un punto. Preparar un conjunto pequeño de preguntas de prueba para esa primera versión. Distribuir la redacción y revisión del banco completo durante las ampliaciones. Hay 300 borradores de IA, 25 por temática, pendientes de revisión. La [plantilla de redacción](Banco-editorial.csv) propone tres lotes de 100 con revisión cruzada.

## Riesgos y recortes

| Señal de riesgo | Decisión propuesta |
|---|---|
| El 14 todavía no se puede terminar una ronda | Aplazar decoración, sonidos y reacciones. Trabajar juntos en la sincronización. |
| Dos clientes reclaman la misma moneda | Comprobar la adjudicación en el servidor antes de añadir lanzamientos. |
| Los jugadores pasan más tiempo esperando que jugando | Medir el tiempo por persona, acortar la revelación y probar preguntas más accesibles. |
| La red de clase impide conectarse | Ensayar una red propia permitida o varias ventanas en un portátil. Conservar un vídeo de una partida real. |
| Faltan horas para documentar | Reservar el cierre de cada sesión para evidencias. Aplazar el tercer distrito y efectos extra. Mantener las categorías del vestuario con pocas opciones por categoría. |

## Guion de presentación de 10 minutos

| Duración | Contenido |
|---|---|
| 1 min | Necesidad, usuarios y propuesta. |
| 1 min | Plan, responsabilidades y riesgo principal. |
| 1 min | Arquitectura lógica. Seguir una respuesta hasta el sorteo. |
| 1 min | Arquitectura física. Ubicar navegadores, servidor y banco de preguntas. |
| 3 min | Demo propuesta con tres jugadores. Pregunta en pantalla dividida, caída, ruleta, viaje al distrito, duelo y marcador. Reservar un clip real del quinto punto. |
| 1 min | IA, revisión humana y CI/CD. |
| 1 min | Resultados de pruebas y lecciones aprendidas. |
| 1 min | Valor observado, límites y posibles mejoras académicas. |

### Ensayo de los tres minutos de demostración

- **0–30 s.** Enseñar el código, la sala libre y los filtros de dificultad y temática. Tener dos equipos ya conectados para que el tercero se una en directo.
- **30–75 s.** Ensayar una pregunta tipo test con dos aciertos y un fallo para garantizar el duelo. Identificarla como ronda preparada. Usar teclas numéricas, sin mostrar la elección del jugador proyectado. Revelar las elecciones de todos. Mostrar el comentario del robot, las reacciones y la caída.
- **75–135 s.** Ver la ruleta, entrar en el distrito que salga y disputar la prueba. Pedir al tercer jugador que cambie de cámara y use la diana.
- **135–180 s.** Comprobar el marcador y el regreso al atril. Mostrar la victoria y los premios con un clip corto identificado como grabación y pasar al proceso de IA.

Si el aula o la red no permiten una partida en directo, proyectar la grabación real comentando los mismos pasos. El número de portátiles, la persona que proyectará y la red siguen sin confirmar.

## Historial

[Primera iteración](historial/Plan-v0.1.md) · El 12/12/2026 se adapta la planificación a la entrega web, tres desarrolladores y dos fechas de exposición. La [versión 0.2](historial/Plan-v0.2.md) se amplía con la realización televisiva y el ensayo de la demo en ocho bloques. La [versión 0.3](historial/Plan-v0.3.md) precede a la incorporación de referencias visuales, personalización, respuestas públicas al cierre y muerte súbita en la [versión 0.4](historial/Plan-v0.4.md). En la [versión 0.5](historial/Plan-v0.5.md) se priorizan las pruebas por dificultad técnica y se incorporan sala libre, selector, premios y sonido. En la [versión 0.6](historial/Plan-v0.6.md) se fija la secuencia de base funcional y ampliaciones por GitHub y se añaden los dos entornos de juego.
