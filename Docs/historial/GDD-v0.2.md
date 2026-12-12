# Don't Fall! · Diseño del juego v0.2

Nombre provisional · 12 de diciembre de 2026 · Daniel, Binhao y Marcos  
Preproducción del MVP universitario · [Plan y documentación](Plan.md)

## 1. La idea

En un concurso televisivo para 2 a 4 amigos, cada participante ocupa una esquina del plató. Entre los cuatro hay una ciudad de juguete. Cuando se revelan las respuestas, las trampillas se abren bajo quienes han fallado. Si hay varios aciertos, la ruleta elige una prueba y la cámara se mete en la maqueta. Los concursantes compiten allí por un punto. Gana quien llegue primero a cinco.

**Decisiones del equipo.** Se juega en navegador, todos contra todos, en salas privadas. Se busca un reparto aproximado del 40 % para preguntas y el 60 % para minijuegos. El humor nace de los tropiezos, las sorpresas y las reacciones de los demás. El objetivo es que den ganas de pedir otra partida, incluso después de caer.

**Vigencia.** Las reglas de partida que siguen se basan en el [borrador original](historial/GDD-v0.1.md). Los tiempos, los distritos concretos, los desempates y los recortes de contenido son propuestas para validar. El alcance se limita a la entrega académica.

## 2. Del atril a la ciudad

| Momento | Qué ve y hace cada persona | Tiempo propuesto |
|---|---|---|
| Sala | El anfitrión comparte el código e inicia con 2 a 4 personas. Cada nombre tiene color y símbolo propios. | Hasta empezar |
| Pregunta | Plano del plató con la pregunta en la pantalla central. El monitor propio se amplía en primer plano para seleccionar o escribir. Los demás atriles solo muestran si se ha confirmado. | Hasta 12 s |
| Revelación | Aparece la solución. Un breve redoble precede a la apertura de las trampillas. | 2 s |
| Ruleta | En la pantalla del plató pasan las tarjetas de todas las pruebas disponibles. Al frenar, se ilumina el distrito ganador. | 2 s |
| Viaje | La cámara cruza el borde de la maqueta y encuadra la zona. Se ven las miniaturas de los clasificados y una instrucción. | 2 s |
| Salida | Los avatares esperan en posiciones equivalentes hasta una señal común. | 2 s |
| Minijuego | Vista elevada de toda la zona, controles de movimiento y salto. Los espectadores ven la misma acción. | Hasta 24 s |
| Resultado | El ganador suma un punto. La cámara sale de la ciudad y los cuatro puestos se preparan para la siguiente pregunta. Al quinto punto entra la celebración final. | 3 s |

**Ejemplo de realización.** Daniel y Marcos aciertan. Binhao cae y un cartel de «Vuelvo en seguida» sale de su atril. La ruleta se detiene en Puerto Grúa. Parpadean las balizas del muelle y la cámara desciende entre dos almacenes. Sobre la plataforma, dos versiones diminutas de los concursantes esperan el pitido. Binhao puede ver quién salta demasiado pronto. Al volver al plató, su trampilla lo devuelve de un bote.

La misma escena puede contener atriles y maqueta. Una copia pequeña de cada personaje aparece en el distrito al acercarse la cámara. No se necesita recorrer la ciudad a pie. La cuenta atrás depende del reloj de la sala y los controles permanecen bloqueados durante el viaje.

## 3. Reglas y casos límite

| Situación | Resolución de trabajo | Estado |
|---|---|---|
| Nadie acierta | Todos vuelven a sus puestos y llega otra pregunta sin punto. | GDD inicial |
| Solo uno acierta | Suma un punto directo, también si es el quinto. | GDD inicial, por revisar |
| Aciertan entre dos y cuatro | La ruleta elige al azar una prueba compatible. Solo los clasificados compiten. | Confirmado |
| Se alcanza el quinto punto | Final inmediato, clasificación y opción de revancha con los marcadores a cero. | Victoria confirmada |
| Nadie responde a tiempo | El silencio cuenta como fallo. Un envío fuera de plazo no modifica el resultado. | GDD inicial |
| Dos o más siguen en pie al acabar o caen juntos los últimos | Una prórroga de hasta 6 s entre empatados con un obstáculo adicional. Si persiste el empate, vuelta al plató sin punto. | Propuesta |
| Sale un jugador | Se retira de la prueba. Si quedan al menos dos en la sala, siguen jugando. Si queda uno, se vuelve a la sala sin proclamar ganador. | Propuesta |
| Sale el anfitrión | El servidor asigna el botón de inicio al participante conectado más antiguo. | Propuesta |
| Se agotan las preguntas | Barajar otro ciclo y evitar repetir la última de inmediato. | Excepción propuesta al GDD inicial |

El servidor sortea una sola vez por ronda y todos ven el mismo resultado. Con dos pruebas, permitir una repetición y evitar tres iguales seguidas combina azar y variedad. No hay puntos por contestar antes, pérdida de puntos al caer ni eliminaciones permanentes.

## 4. Dos barrios jugables para la primera versión

| Distrito propuesto | Prueba y objetivo | Qué provoca la risa | Cómo se protege la igualdad |
|---|---|---|---|
| Plaza Neón | **Suelo de colores.** Un letrero anuncia un símbolo. Corre hasta una baldosa que lo tenga antes de que las demás se hundan. | Los muñecos corren en grupo y el suelo desaparece bajo sus pies. | Color más símbolo, destinos alcanzables, avisos comunes y sin bloqueo entre jugadores. |
| Puerto Grúa | **Barra giratoria.** Salta el brazo acolchado de una grúa en un muelle circular. Aumenta la velocidad. | Un impacto lanza al muñeco al agua con una postura exagerada. | Salidas equidistantes del centro, giro anticipado y una vuelta de aviso sin eliminar. |

Gana el último en pie. El servidor resuelve posiciones y contactos con reglas sencillas. Los rebotes y aspavientos se dibujan después del impacto. Si falla el salto en red durante el prototipo, sustituir Puerto Grúa por **Mercado a la fuga**, una carrera por recoger monedas sin saltos, previa revisión del equipo. Un tercer distrito solo se plantea si los dos primeros funcionan.

### Personajes y caos

- Propuesta de síntesis visual entre las dos referencias del equipo. Humanos cabezones, bajos y rechonchos, manos grandes, piernas cortas y silueta low poly. Una base común con cuatro colores, símbolos y peinados.
- Al moverse se bambolean. Al aterrizar se aplastan un instante. La reacción exagerada nunca prolonga la pérdida de control en la siguiente ronda.
- Para empezar, los rivales se atraviesan. Posible variante de empujones suaves con enfriamiento, pendiente de decisión. Los espectadores pueden activar aplausos o bocinas con límite de frecuencia si hay tiempo.
- Focos, rótulos, redobles y efectos de público hacen de presentador. Se aplazan la voz grabada y el personaje adicional.

## 5. Preguntas, controles y ritmo

**Contenido propuesto.** Arrancar con 30 preguntas revisadas en castellano, ampliables. Tipo test con cuatro opciones y palabras con huecos para aprovechar las dos funciones del monitor. Ejemplo de texto «Capital de Australia · C _ N B _ R R A». El jugador introduce A y E. Aceptar mayúsculas y minúsculas, tolerar tildes y conservar la diferencia entre N y Ñ. Alternar categorías y priorizar enunciados breves. Verdadero o falso y anagramas quedan como ampliaciones del borrador inicial.

**Controles propuestos para ordenador.** Clic o teclas 1 a 4 para elegir, teclado para escribir, Intro para confirmar, WASD o flechas para moverse y espacio para saltar. El monitor permite corregir hasta confirmar. Durante una pregunta, escribir nunca mueve el avatar.

**Qué significa 40/60.** Proponemos medir el tiempo activo del concurso en preguntas y pruebas, excluyendo presentaciones, viajes y resultados. No altera el valor del punto. Medir aparte el tiempo que cada jugador pasa como espectador.

Con 10 preguntas de 12 segundos y 8 pruebas de 24 segundos, el reparto sería 38,5 % y 61,5 %. Si solo hay 4 pruebas, cambia a 55,6 % y 44,4 %. Con dos jugadores, los dos deben acertar para que haya duelo. Probar primero preguntas asequibles y cierre al confirmar todos. Si hay pocas pruebas, comparar el punto directo con un reto individual corto para el único acertante.

Una ronda completa sin prórroga puede ocupar 47 segundos. Cinco a diecisiete rondas puntuables dan entre 3 min 55 s y 13 min 19 s si todas duran ese tiempo. Las rondas sin punto pueden alargar la partida. El objetivo inicial de 5 a 15 minutos requiere pruebas.

## 6. Límites y decisiones pendientes

La prioridad es una partida web completa con sala, preguntas, trampillas, ruleta, transición a dos zonas, espectadores, victoria y revancha. Se quedan fuera del MVP las cuentas, tienda, clasificación persistente, exploración libre, físicas de cuerpo completo, modos por equipos y lanzamiento comercial.

Para la siguiente revisión quedan el acierto único, las interacciones físicas, la vista durante las pruebas, el entorno de la demo, la disponibilidad del equipo y la aceptación del alcance de contenido. Los requisitos verificables están en la [especificación](Requisitos.md).

## Historial

| Versión | Cambios |
|---|---|
| 0.1 | Concepto inicial, reglas, preguntas, minijuegos, arquitectura, tecnologías y planificación. |
| 0.2 · 12/12/2026 | Se adopta el navegador por el plazo y la experiencia del equipo. Se fijan cinco puntos, cuatro esquinas, ruleta y miniciudad. Se propone un alcance reducido para probar el ritmo 40/60. |
