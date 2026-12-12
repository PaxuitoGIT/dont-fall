# Don't Fall! · Plan del proyecto y documentación

**Versión 0.2 · 12 de diciembre de 2026 · Preproducción**  
Equipo de desarrollo de tres estudiantes, Daniel, Binhao y Marcos. Presentaciones del 21 y 22 de diciembre. Se propone dejar la versión ensayada el día 20 para cubrir la primera fecha. Las horas disponibles y el reparto individual siguen por confirmar.

## Documentos del proyecto

El [GDD vigente](GDD.md) explica la experiencia de juego. El siguiente índice organiza los ocho apartados de documentación del Checkpoint 3, página 10. Los documentos describen el diseño previsto. La validación con usuarios, los resultados y la publicación dependen del desarrollo.

| Entregable | Avance y evidencia pendiente |
|---|---|
| 1. [Caso de negocio](Caso-de-negocio.md) | Hipótesis y alternativas. Contrastar con jugadores. |
| 2. [Especificación de requisitos](Requisitos.md) | Historias, casos de uso y criterios propuestos. Cerrar excepciones. |
| 3. Plan de proyecto | Este documento. Acordar dedicación, responsables e hitos. |
| 4. [Arquitectura lógica](Arquitectura-logica.md) | Componentes y secuencia de ronda. Revisar frente al código. |
| 5. [Arquitectura física](Arquitectura-fisica.md) | Navegadores, servidor, datos y despliegue. Confirmar entorno de clase. |
| 6. [Informe de pruebas](Pruebas.md) | Matriz del modelo en V. Sin ejecuciones todavía. |
| 7. [Guía de usuario](Guia.md) | Recorrido previsto. Añadir URL, controles definitivos y capturas. |
| 8. [Uso y evaluación de IA](IA.md) | Primeras decisiones documentadas. Añadir evidencias de programación y pruebas. |

También se entregan código fuente, diagramas, diapositivas y MVP. El enunciado reserva un 40 % para entregables y un 60 % conjunto para innovación, planificación, arquitectura, funcionalidad, documentación y presentación.

## Trabajo de los tres estudiantes

Los tres programan, revisan cambios de un compañero, escriben las pruebas de su parte y actualizan los documentos relacionados. Reparto inicial orientativo, intercambiable según experiencia y horas.

| Responsable propuesto | Trabajo y entregas | Dependencia |
|---|---|---|
| Daniel | Servidor, salas, reloj, puntos y pruebas de integración. Coordinar CI/CD y arquitectura física. | Contrato de eventos y reglas acordadas. |
| Binhao | Plató, atriles, avatares, movimiento de cámara y controles. Coordinar guía y demostración. | Estado de ejemplo y anclajes de los distritos. |
| Marcos | Mecánicas de las dos pruebas, colisiones y pruebas unitarias. Coordinar balance e informe de pruebas. | Interfaz común de inicio, actualización y resultado. |
| Los tres | Base compartida, interfaz de preguntas, banco revisado, validación del caso de negocio, registro de IA, diagramas y presentación. | Integración diaria con un único repositorio. |

## Calendario propuesto para diciembre de 2026

El desarrollo empieza tras cerrar el diseño con el equipo. Si se reduce el tiempo, conservar la prueba de extremo a extremo y el ensayo.

| Fecha | Paquete de trabajo | Criterio para darlo por terminado |
|---|---|---|
| 12 | Revisar alcance, condiciones de la demo, acierto único, controles y tareas. | Se puede simular una ronda en papel y explicar todas sus salidas. |
| 13 | Base común de JavaScript, servidor, dos navegadores, escena mínima y primera prueba automática. | Ambos ven la misma sala, se ejecuta una comprobación en CI y los tres pueden arrancar el proyecto. |
| 14 | Pregunta privada, revelación, trampilla y primera versión de Plaza Neón. | Dos clientes completan una ronda, ven el mismo punto y vuelven a responder. |
| 15 | Maqueta, giro de ruleta, cámara, observación y primer despliegue de prueba. | Tres jugadores ven el mismo distrito desde equipos distintos y uno puede observar. |
| 16 | Puerto Grúa, victoria, revancha, cierre de respuestas y límites de sala. | Se puede completar un concurso a cinco y empezar otro. |
| 17 | Banco revisado, desconexiones, empates y animaciones. | Se han probado cuatro clientes, incluidos fallos, y se decide si cabe algún extra. |
| 18 | Congelar funciones y probar partidas con 2, 3 y 4 participantes. | Se registran duración, reparto de tiempo, esperas, fallos y versión del código. |
| 19 | Corregir bloqueos, repetir pruebas, finalizar documentación y preparar diapositivas. | Se puede rastrear cada requisito a un resultado y cada afirmación de IA a una evidencia. |
| 20 | Ensayo completo, prueba en red y copia local. | Versión identificada en Git, acceso comprobado, vídeo de respaldo y presentación en 10 minutos. |
| 21 y 22 | Presentación. | Usar la versión ensayada. Evitar despliegues durante la demostración. |

## Base compartida y CI/CD

1. Acordar el nombre de los eventos, las fases de partida y un ejemplo de estado de sala. Crear después una base con cliente, servidor, reglas compartidas sin soluciones, contenido privado y pruebas.
2. Trabajar en ramas cortas y revisar cada cambio con otra persona. Mantener una rama de integración que los tres puedan ejecutar.
3. En cada solicitud de cambios y en la rama integrada, [GitHub Actions](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs) instalará las dependencias fijadas, validará preguntas, ejecutará las pruebas de reglas y de sala y construirá el cliente. Conservar los informes.
4. Si se elige [Render](https://render.com/docs/deploys), conectar la rama integrada y configurar el despliegue después de las comprobaciones de CI. Verificar que la nueva versión responde y acepta dos jugadores. Si falla, recuperar la última versión ensayada. La configuración aún no existe.

## Riesgos y recortes

| Señal de riesgo | Decisión propuesta |
|---|---|
| El 14 todavía no se puede terminar una ronda | Aplazar decoración, sonidos y reacciones. Trabajar juntos en la sincronización. |
| El salto cambia de resultado entre equipos | Probar el mismo caso con latencia. Si persiste, sustituir la grúa por recogida de monedas. |
| Los jugadores pasan más tiempo esperando que jugando | Medir el tiempo por persona, acortar la revelación y probar preguntas más accesibles. |
| La red de clase impide conectarse | Ensayar una red propia permitida o varias ventanas en un portátil. Conservar un vídeo de una partida real. |
| Faltan horas para documentar | Reservar el cierre de cada sesión para evidencias. Recortar el tercer distrito, la personalización y efectos extra. |

## Guion de presentación de 10 minutos

| Duración | Contenido |
|---|---|
| 1 min | Necesidad, usuarios y propuesta. |
| 1 min | Plan, responsabilidades y riesgo principal. |
| 2 min | Diagramas lógico y físico, incluida una respuesta privada. |
| 3 min | Demo con tres jugadores. Dos aciertan y uno cae. Mostrar ruleta, entrada al distrito, prueba y marcador. Usar un clip real para el quinto punto si falta tiempo. |
| 1 min | IA, revisión humana y CI/CD. |
| 1 min | Resultados de pruebas y lecciones aprendidas. |
| 1 min | Valor observado, límites y posibles mejoras académicas. |

## Historial

[Primera iteración](historial/Plan-v0.1.md) · El 12/12/2026 se adapta la planificación a la entrega web, tres desarrolladores y dos fechas de exposición.
