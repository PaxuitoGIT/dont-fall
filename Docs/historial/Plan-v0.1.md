# Concurso de trampillas · Plan de diseño y entrega

Primera iteración. El [GDD v0.1](GDD.md) contiene el diseño original. Las propuestas de este plan quedan abiertas hasta revisarlas con el equipo.

## 1. Qué queremos que ocurra en una partida

La idea confirmada es un concurso todos contra todos para un máximo de cuatro personas, con preguntas, trampillas y minijuegos. El GDD propone partidas privadas en PC de 2 a 4 jugadores, de 5 a 15 minutos, con victoria a 5 puntos.

**Hipótesis para el caso de negocio.** Un grupo de amigos que se reúne por voz y tiene diez minutos libres quiere jugar junto aunque sus miembros tengan distintos niveles de conocimientos y habilidad con el teclado. El concurso les permite compartir el momento de la respuesta, ver cómo cae quien falla y volver a competir en la siguiente pregunta.

Para comprobarlo, preguntar a varios grupos qué jugaron la última vez que tenían poco tiempo, cómo decidieron y si alguien se quedó fuera. Comparar después una trivia, un juego de minipruebas y esta propuesta según tiempo hasta empezar, participación y ganas de repetir. La necesidad y la ventaja de la propuesta están pendientes de validación.

### Una ronda de ejemplo

Cuatro concursantes ven «¿Cuál es la capital de Australia?» y completan «C _ N B _ R R A» en privado. Dos aciertan, uno falla y otro se queda sin tiempo. Al revelar «CANBERRA», se abren dos trampillas. En el centro del plató se ilumina el suelo de colores. Los dos clasificados corren hacia la casilla con el símbolo anunciado. Solo uno llega y suma un punto. Para la siguiente pregunta, los cuatro están de nuevo en sus puestos.

**Propuesta de puesta en escena.** Hacer que el suelo del propio plató se transforme en la prueba. Quienes caen reaparecen en una grada desde la que pueden reaccionar sin intervenir en el resultado. Una cámara general permite ver quién se salva y quién cae. Las reacciones son opcionales.

### La decisión más importante para el ritmo

Con las reglas actuales, dos amigos pueden terminar 5 a 4 sin disputar un solo minijuego si en cada pregunta acierta uno distinto de forma alterna. Si cada persona acertara el 60 % de forma independiente, habría minijuego en el 36 % de las preguntas con dos jugadores y en el 82,08 % con cuatro. Es un ejemplo matemático. La dificultad compartida puede hacer que los aciertos estén correlacionados.

| Variante por discutir | Si solo acierta una persona | Consecuencia |
|---|---|---|
| Regla del GDD | Gana el punto directamente | Premia el conocimiento y acorta la ronda. Puede haber pocas pruebas. |
| Reto en solitario | Debe superar una versión breve de la prueba, por ejemplo saltar dos barridos | Mantiene la tensión de la trampilla. El resto mira y puede quedar la ronda sin punto. |
| Repesca | El único acertante se clasifica y los demás disputan una pregunta extra para volver | Favorece los duelos. Hay que limitar la repesca y decidir qué ocurre si nadie vuelve. |

En las primeras partidas de prueba conviene registrar rondas con minijuego, tiempo que pasa cada jugador mirando, duración total y si quieren revancha. Separar los resultados por número de participantes.

## 2. Qué exige la asignatura

El enunciado plantea cuatro semanas, grupos de 3 o 4 estudiantes, una solución original y viable a una necesidad real y un MVP funcional. El GDD estima 10 u 11 días de desarrollo. Hay que confirmar cuánto tiempo queda para la entrega y qué parte se reserva a pruebas y presentación.

| Documentación de la página 10 | Base del GDD | Trabajo pendiente |
|---|---|---|
| Caso de negocio | Concepto y referencias | Validar público, oportunidad, alternativas y propuesta de valor. |
| Especificación de requisitos | Reglas, pantallas y controles | Escribir historias, casos de uso, requisitos funcionales y de calidad con criterios medibles. |
| Plan de proyecto | Calendario, prioridades y riesgos | Desglosar tareas, dependencias, responsables e hitos según disponibilidad real. |
| Arquitectura lógica | Estados y componentes | Dibujar el recorrido de una respuesta y de la adjudicación de un punto, incluidos fallos. |
| Arquitectura física | Unity, clientes, anfitrión, Relay y JSON | Detallar despliegue, datos, límites de confianza, rendimiento y escalabilidad. Justificar qué se conserva y qué se pierde al salir. |
| Informe de pruebas | Casos previstos | Vincular requisitos y pruebas según el modelo en V. Registrar resultados reales, incidencias y repeticiones. |
| Guía de usuario | Flujo de pantallas | Explicar instalación, acceso por código, controles, reglas y recuperación ante errores. |
| Uso y evaluación de IA | Pendiente en el GDD | Documentar herramientas, aportación y revisión humana en diseño, desarrollo y pruebas. |

Las páginas 9 a 12 piden también control de versiones, un flujo mínimo de DevOps, pruebas y validación automatizadas con IA, código fuente, diagramas, diapositivas y MVP. La presentación dura 10 minutos e incluye demostración, proceso de IA, lecciones aprendidas, evolución y valor del producto. El reparto indicado es 40 % para entregables y 60 % para innovación, planificación, arquitectura, funcionalidad, documentación y presentación en conjunto.

## 3. Propuesta de trabajo para las siguientes iteraciones

1. **Alcance y experiencia.** Confirmar equipo, fecha, entorno de demostración, público y peso relativo de preguntas y pruebas.
2. **Reglamento.** Recorrer partidas de 2, 3 y 4 personas. Cerrar acierto único, nadie acierta, empates, desconexiones, fin del banco y victoria.
3. **Plató y contenido.** Definir cámaras, controles, presentador, tono del humor, tipos de pregunta y reglas completas de cada prueba. Separar contenido imprescindible y ampliaciones.
4. **Ingeniería y calendario.** Relacionar requisitos, diagramas, decisiones técnicas, tareas, responsables y pruebas. Acordar qué se recorta si falla un hito.
5. **Revisión previa al desarrollo.** Simular una partida en papel y ensayar el guion de la demo. Comprobar que se puede explicar por qué existe el juego y verificar que funciona.

### Primer hito técnico propuesto para cuando se apruebe el plan

Adelantar la integración que el GDD sitúa en el día 7. Primero verificar con dos equipos que se puede entrar por código, responder una pregunta, resolver una prueba de suelo de colores, ver el mismo marcador y volver al plató. Repetir con más participantes y con una respuesta incorrecta para comprobar la trampilla y el espectador. Ampliar el contenido después de verificar ese recorrido.

**Ejemplo de trazabilidad.** RF-01, «cada ronda concede como máximo un punto». La prueba unitaria comprueba la regla de puntuación. La prueba de integración envía dos veces el resultado de la misma ronda. La prueba de sistema comprueba que todos ven el mismo marcador. Para aceptar el requisito, el equipo debe observar que se ha sumado exactamente un punto al ganador y que todos pueden responder a la pregunta siguiente.

**Ejemplo de automatización propuesta.** En cada cambio enviado a revisión, validar el formato del banco de preguntas, detectar identificadores duplicados y ejecutar pruebas de las reglas. Conservar los informes. Usar un agente para proponer casos límite y revisar con el equipo qué comportamientos se consideran correctos.

### Registro inicial de uso de IA

| Fase | Herramienta y tarea | Resultado disponible | Revisión pendiente |
|---|---|---|---|
| Diseño | Codex y habilidad de PDF para contrastar enunciado y GDD | Mapa de entregables, ejemplo de partida sin minijuegos y variantes de la regla | El equipo debe comprobar la interpretación y elegir la regla. |

En las siguientes fases, anotar también propuestas descartadas, errores detectados y evidencia de las mejoras. Evitar atribuir ahorros de tiempo sin haberlos medido.
