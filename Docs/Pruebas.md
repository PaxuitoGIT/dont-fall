# Informe de pruebas · Matriz y primeras evidencias

**Estado a 13/12/2026.** El [informe de ejecución en inglés](en/Testing.md) registra 84 comprobaciones automáticas superadas en la integración combinada de los cuatro distritos (incluyendo las suites de integración sobre sockets reales `I1`, `I4`, `I6`, `I8` e `I10`, los desempates en los distritos del PR `#19`, Barrido municipal, la compatibilidad LAN en Node 22+ y las evidencias rojo→verde [I4-I10-red.txt](evidence/I4-I10-red.txt) / [I4-I10-green.txt](evidence/I4-I10-green.txt)), además de los recorridos de navegador (`smoke`, `studio`, `group`, `practice` y `acceptance`). La tabla de 30 casos conserva los criterios esperados y el alcance pendiente en aula.

## Modelo en V

El objetivo de negocio se valida con jugadores. Los requisitos del concurso se comprueban en el sistema completo. Los intercambios entre navegador y servidor se prueban en integración. Las reglas aisladas se comprueban mediante pruebas unitarias. Si una regla cambia, revisar su requisito y sus casos antes de aceptar la modificación.

| Caso | Nivel y requisito | Acción | Resultado esperado |
|---|---|---|---|
| U1 | Unitario · RF-01 | Resolver dos veces la misma ronda con un ganador que tenía 4 puntos. | Una sola suma, victoria a 5 y puntuación bloqueada. |
| U2 | Unitario · RF-03 | Probar opción, huecos, acentos, Ñ, plazo vencido y confirmación duplicada. | Solo se acepta el primer envío válido dentro del plazo. Se conservan las diferencias significativas. |
| U3 | Unitario · RF-01, RF-04, RF-05 | Simular 0, 1, 2, 3 y 4 aciertos. | Cero aciertos deja el marcador intacto. Uno suma el punto directo sin ruleta, incluso al pasar de 4 a 5. Con varios hay un único sorteo. |
| U4 | Unitario · RF-06, RF-16 | Simular dos últimas caídas simultáneas, supervivientes al agotar el tiempo y empate repetido. | Solo los empatados siguen en muerte súbita de dificultad creciente. Solo el ganador puntúa. Si persiste el empate tras dos intentos, nadie puntúa. |
| U5 | Unitario · RF-03 | Validar IDs, estructura, opciones, huecos y soluciones del banco. | Se detectan duplicados, soluciones imposibles y campos incompletos antes de publicar. |
| I1 | Integración · RF-02, RNF-04 | Crear dos salas, probar un código inválido y disputar la última plaza en paralelo. | Aislamiento, límite de cuatro y ningún acceso indebido. |
| I2 | Integración · RF-03, RF-04, RNF-04 | Conectar tres clientes. Dos contestan bien y uno deja pasar el tiempo. Revisar mensajes. | Respuestas privadas hasta el cierre, dos clasificados y un espectador sin control. |
| I3 | Integración · RF-05, RNF-02 | Forzar cada resultado del sorteo en pruebas y observar cuatro clientes. | Un mismo distrito e instante de inicio por ronda. No se puede mover antes de la señal. |
| I4 | Integración · RF-08 | Salir como jugador y como anfitrión en sala y durante la prueba. | Se informa de la salida y se aplica la regla acordada incluso si queda una sola persona. |
| S1 | Sistema · RF-01, RF-06, RF-07, RNF-01, RNF-02 | Jugar con 2, 3 y 4 clientes, probar todos los distritos y pedir revancha. | Mismo resultado en todos, vuelta al plató, victoria a cinco y reinicio sin datos arrastrados. |
| S2 | Sistema · RNF-03 | Registrar imágenes por segundo en cada distrito y legibilidad de los símbolos. | Media de 30 o más a 1280 × 720 y baldosas distinguibles sin color. |
| A1 | Aceptación · RNF-05 | Observar grupos de amigos. Preguntar qué les frustró y si jugarían de nuevo. | Evaluar duración, participación, tiempo de espera y ganas de repetir. Informar desviaciones. |
| S3 | Sistema · RF-03, RF-09, RF-12 | Revisar la composición con 2, 3 y 4 participantes, incluidos los últimos segundos y la vista de demo. | Todos los rostros, nombres, puntos y enunciado son legibles a 1280 × 720. Ni gestos ni resaltados en proyección revelan las elecciones antes del cierre. Se ve el robot y después el plano de caída. |
| S4 | Sistema · RF-10 | Resolver una pregunta de cada formato y simular una imagen que no carga en un equipo. | Cada formato admite su entrada y valida la solución. Si falta un recurso, todos reciben otra pregunta sin penalización. |
| S5 | Sistema · RF-11 | Saltar, chocar, empujar, lanzarse en plancha y arrojar una pelota. Repetir desde cada puesto. | Las acciones solo funcionan en la zona y fase previstas, con el mismo resultado en todos los clientes. La cámara permite ver el obstáculo y la zona segura. |
| I5 | Integración · RF-04, RF-13 | Cambiar la cámara, aplaudir, abuchear y lanzar tomates. Repetir los mismos controles sin espectador y comparar la simulación. | La grada cambia la reacción del robot, sin alterar tiempos, posiciones, obstáculos ni ganador. |
| S6 | Sistema · RF-14 | Elegir aspecto, intentar repetir un color ocupado y comenzar una revancha. | Se resuelve el conflicto de color y se conservan las cinco elecciones aceptadas. El tamaño de colisión es común. |
| I6 | Integración · RF-03, RF-15, RNF-04 | Comparar mensajes de dos rondas, una de texto y otra de opciones. Incluir silencio y texto con caracteres especiales. | Antes del cierre se ocultan las elecciones. Después, solo la sala recibe cada respuesta asociada al autor, la solución y el comentario. Se representa texto literal. |
| S7 | Sistema · RF-16, RNF-05 | Provocar empates en ambas pruebas y medir cuánto duran con dos y cuatro concursantes. | Se mantiene la misma prueba, aumenta la dificultad sin eventos aleatorios y se vuelve al marcador tras una única victoria o tras dos intentos empatados sin punto. |
| I7 | Integración · RF-17, RF-21 | Empujar mientras otro edita el nombre, saltar al empezar y comprobar los atriles. | Se corta el movimiento previo y las acciones de práctica no se reflejan en la gala. |
| I8 | Integración · RF-18 | Elegir nivel como creador, intentar cambiarlo como invitado y agotar el conjunto seleccionado. | Mismo nivel en todos los clientes. Solo el creador puede elegir antes de empezar y el nuevo ciclo conserva el filtro. |
| U6 | Unitario · RF-19 | Con reloj simulado, enviar a 9,99 s y 10,01 s en cada formato y probar cierre al confirmar todos. | La primera respuesta entra y la tardía se rechaza. Hay un único cierre y la precarga no consume tiempo. |
| S8 | Sistema · RF-12, RF-20 | Revisar saludo, ironía y victoria con sonido y en silencio. | El texto se entiende completo en ambos casos. Las sílabas no consumen tiempo de respuesta ni revelan aciertos por anticipado. |
| U7 | Unitario · RF-21 | Probar empate en un premio, participantes sin datos, duplicados, revancha y partidas sin grada. | No hay doble cómputo, premios sin datos ni alteración de puntos. Las estadísticas vuelven a cero. |
| I9 | Integración · RF-06, RF-16 | Intentar recoger una misma moneda desde dos clientes y empatar al final. | Una moneda se contabiliza como máximo una vez. Solo los finalistas pueden recoger la de desempate. |
| U8 | Unitario · RF-10, RF-22, RF-23 | Comprobar el banco de entrega, barajar los 300 identificadores y consumir bloques de diez en Mixta con todos los temas. | Doce temas con 25 preguntas cada uno, ocho formatos y 150 fáciles, 90 medias y 60 difíciles. Cada bloque completo da 5/3/2 sin identificadores repetidos. |
| U9 | Unitario · RF-22, RF-23 | Filtrar por varios temas y por uno. Probar 0, 1, 5, 16 y 17 preguntas, nivel agotado y nuevo ciclo. | Con 1–16 aparece un aviso que permite seguir. Con 17 desaparece. Con cero no se inicia. Solo se eligen temas válidos. Se evita repetir mientras haya alternativas inéditas. |
| I10 | Integración · RF-18, RF-22 | Editar temas en la sala, intentar cambiarlos desde un invitado o con la partida iniciada y volver a la sala. | El contador coincide entre clientes. Solo el creador puede cambiar la selección antes de cada concurso. |
| S9 | Sistema · RNF-06, RF-22, RF-24 | Jugar desde dos redes por internet y en dos portátiles en una LAN sin internet. Incluir pregunta gráfica, música, grada y vuelta al plató. | En cada entorno carga todo el contenido y ambos clientes muestran el mismo resultado. Verificar que se usa la URL del servidor correcto. |
| A2 | Aceptación · RF-20, RF-24 | Escuchar el locutor B con la nueva música de plató y probar varias rondas con música, sin música y con el robot silenciado. | Registrar preferencia, fatiga percibida y si se entiende la cuenta atrás. Ninguna intervención bloquea la lectura o tapa avisos esenciales. |

## Protocolo de evidencia

- Automatizar U1 a U9 e I1 a I10 según las funciones aprobadas en la integración continua. Pedir a un agente que proponga límites y genere casos, revisar sus resultados esperados con una persona antes de ejecutarlos y guardar el informe.
- En S1 distinguir entre ventanas de un solo equipo y equipos independientes. Hacer al menos un ensayo en las condiciones de la presentación. Registrar cuántos clientes y cuántas personas intervinieron.
- En A1 calcular el porcentaje de minijuego como segundos de prueba activa divididos entre segundos de pregunta más segundos de prueba activa. Separar tiempos de cámara, esperas y espectadores. Informar datos por tamaño de grupo, sin promediar sesiones inexistentes.
- Para ajustar los 10 segundos, separar por formato y dificultad el tiempo de confirmación, los aciertos y las preguntas en blanco. Preguntar a los participantes si les faltó tiempo para leer o para escribir.
- Para cada ejecución anotar fecha, versión de Git, persona responsable, entorno, entrada, resultado real, estado, defecto asociado, evidencia y repetición tras la corrección. La entrega final debe incluir los fallos pendientes y sus efectos.
