# Don't Fall! · Diseño del juego v1.0

Nombre definitivo · 12 de diciembre de 2026 · Daniel, Binhao y Marcos  
Preproducción del MVP universitario · [Plan y documentación](Plan.md)

[Dirección artística y catálogo de pruebas](arte/Guia-visual.md) · [Versión anterior](historial/GDD-v0.6.md)

## 1. La idea

En un concurso televisivo para 2 a 4 amigos, cada participante ocupa una esquina del plató. Entre los cuatro hay una ciudad de juguete. Cuando se revelan las respuestas, las trampillas se abren bajo quienes han fallado. Si hay varios aciertos, la ruleta elige una prueba y la cámara se mete en la maqueta. Los concursantes compiten allí por un punto. Gana quien llegue primero a cinco.

**Decisiones del equipo.** Se juega en navegador, todos contra todos, en salas privadas por internet o red local. Se busca un reparto aproximado del 40 % para preguntas y el 60 % para minijuegos. El humor nace de los tropiezos, las sorpresas y las reacciones de los demás. El objetivo es que den ganas de pedir otra partida, incluso después de caer.

**Vigencia.** Las reglas de partida que siguen se basan en el [borrador original](historial/GDD-v0.1.md). La sala libre, los 10 segundos por pregunta, la dificultad elegida por el anfitrión, la muerte súbita y los premios están confirmados. Los valores de balance y el orden técnico concreto son estimaciones para probar. El alcance se limita a la entrega académica.

## 2. Del atril a la ciudad

| Momento | Qué ve y hace cada persona | Tiempo propuesto |
|---|---|---|
| Sala | El anfitrión comparte el código, elige la dificultad y las temáticas e inicia con 2 a 4 personas. Los demás pueden personalizarse y jugar en el plató. | Hasta empezar |
| Pregunta | El plano general da paso a una pantalla dividida con los rostros de los avatares. Abajo aparecen el enunciado y la zona de respuesta privada. | Hasta 10 s |
| Revelación | Se muestran la solución y las respuestas individuales. El robot comenta la jugada. Corte al plano general para ver caer a quienes fallan. | 4 s |
| Ruleta | En pantalla aparece una ruleta horizontal de tres cuadrantes (`4,2 s`) que recorre los 14 distritos y desacelera con suspense hasta iluminar el distrito ganador. | 4,2 s |
| Viaje | La cámara cruza el borde de la maqueta y encuadra la zona. Se ven las miniaturas de los clasificados y una instrucción. | 2 s |
| Salida | Los avatares esperan en posiciones equivalentes hasta una señal común. | 2 s |
| Minijuego | Cada distrito tiene su cámara. En la introducción se muestran solo los controles disponibles en esa prueba. | Hasta 24 s |
| Resultado | El ganador suma un punto. La cámara sale de la ciudad y los cuatro puestos se preparan para la siguiente pregunta. Al quinto punto entra la celebración final. | 3 s |

**Ejemplo de realización.** Daniel y Binhao aciertan. Marcos cae y un cartel de «Vuelvo enseguida» sale de su atril. La ruleta se detiene en Mercado a la fuga. La cámara cruza los toldos y se posa sobre la plaza del mercado. Los dos concursantes salen a por monedas. Al volver al plató, la trampilla devuelve a Marcos de un bote.

La misma escena puede contener atriles y maqueta. Una copia pequeña de cada personaje aparece en el distrito al acercarse la cámara. No se necesita recorrer la ciudad a pie. La cuenta atrás depende del reloj de la sala y los controles permanecen bloqueados durante el viaje.

### Identidad visual y vestuario

Quedan aprobadas las seis láminas y la pantalla de preguntas. Mantener el estilo, las proporciones, las caras y los peinados de los personajes ilustrados. El plató rodea una maqueta de ciudad estadounidense moderna con proporciones de juguete. Taxis amarillos, torres de ventanas grandes, puentes metálicos y calles de esquinas redondeadas sirven como referencias durante el viaje. Los edificios más altos quedan fuera de las líneas de visión de las pruebas.

En la sala se puede previsualizar y cambiar el nombre, color, peinado, expresión facial y accesorios (gafas, sombreros y bigotes). Todas las opciones están disponibles desde el principio. Para el MVP se propone un catálogo corto por categoría y una opción de quitar cada accesorio. El color y símbolo del puesto ayudan a localizar al avatar. Si coinciden dos solicitudes del mismo color, el servidor conserva la primera e invita a elegir otro. Las expresiones de reacción son temporales. La personalización acompaña al jugador en los primeros planos, la maqueta, el podio y la revancha sin modificar las colisiones.

### Una sala de espera jugable

Las peanas de la lámina son los puntos de aparición. En cuanto un concursante entra, puede correr por el plató, saltar, chocar y empujar a sus amigos. El vestuario sigue disponible. Se propone proteger al personaje mientras edita y evitar que el teclado active acciones al escribir el nombre.

Las trampillas permanecen cerradas y el perímetro devuelve al personaje a una posición segura si se sale. Se permite practicar sin sumar puntos, estadísticas ni premios. Al pulsar **Empezar**, el servidor corta los movimientos de espera, coloca a cada persona en su atril y restablece velocidades y tiempos de recuperación. Nadie debe ganar ventaja por su posición inicial.

### La pregunta como realización de televisión

![Propuesta de pantalla de pregunta con tres avatares y el presentador](arte/pregunta-v0.3.png)

[Referencia conceptual y texto de generación](arte/Referencia.md). Los avatares son ficticios. El reloj de la ilustración antigua marca 12. La regla vigente son 10 segundos para todos los formatos.

1. **Entrada.** El robot da paso a la pregunta. La pantalla se divide en dos, tres o cuatro columnas iguales según los participantes de la ronda. Son primeros planos de los avatares del juego. No se activa la cámara del portátil.
2. **Lectura.** Reservar aproximadamente el 55 % superior para caras, nombre, puntos sobre cinco y un indicador de confirmación. Mantener el orden de los atriles durante la partida para reconocer a cada concursante de un vistazo.
3. **Respuesta.** En la franja inferior, cada navegador presenta el enunciado, el reloj y sus propios controles. Cuatro opciones en dos filas, dos botones para verdadero o falso o un campo de escritura según el formato. Una imagen puede sustituir al retrato pequeño del presentador si hace falta espacio.
4. **Tensión.** Un avatar puede levantar una ceja, mirar al de al lado o sudar en los últimos segundos. Al confirmar, aparece un candado neutro. Ningún gesto depende del acierto antes del cierre.
5. **Revelación.** Al cerrar el plazo o confirmar todos, publicar simultáneamente la solución, la respuesta enviada por cada uno y su acierto o fallo bajo el rostro. Mostrar «Sin respuesta» si no confirmó. El robot comenta alguna elección. Volver a los atriles para que se entienda qué trampilla se abre. Si solo hubo un acierto se salta la ruleta.

**Ejemplo de revelación.** En la pregunta de Australia, Daniel y Binhao eligieron Canberra y Marcos eligió Sídney. El robot mira al tercero y suelta «Sídney tendrá que esperar». Cae Marcos y los otros dos pasan a la ruleta. Para el MVP se propone un repertorio de frases escritas para errores frecuentes y otras generales para texto libre. No hace falta generar diálogos en directo.

**Proyección en clase, propuesta.** Para la ronda de demostración, usar una pregunta de opciones y activar una vista discreta en el equipo proyectado. El concursante elige con 1–4 y confirma con Intro. Ocultar foco de selección, texto y resaltado de la opción en esa vista, manteniendo el aviso de respuesta recibida. Los demás equipos mantienen su interfaz privada habitual. Si se necesitan preguntas escritas en la demo, valorar una ventana de público separada.

**Presentador confirmado.** Robot de esmoquin con cabeza de televisor y humor sarcástico. El rostro de píxeles cambia según la situación. Cada frase aparece por escrito. Un balbuceo original, grave y breve, acompaña las intervenciones principales. Para reducir la fatiga se proponen pausas entre frases y evitar la repetición del sonido en cada letra o acción. Se sincronizan los cambios de tono y expresión con el ritmo del texto. No hay locución comprensible. El jugador puede seguir todo el concurso con el audio silenciado. La presentación no consume segundos de respuesta.

**Voz de referencia.** Binhao elige [B · Locutor grave](arte/audio/v0.6/robot-locutor.wav) como punto de partida. Las tres entonaciones corresponden al saludo, la ironía y la victoria. Probar primero el volumen y la frecuencia de intervención con varias rondas seguidas. Mantener el tono ajustable.

**Dirección musical.** Tomar de ¡Ahora caigo! la energía de un concurso de plató, la tensión del reloj y la pausa cómica previa a la caída. La [maqueta original con el locutor B](arte/audio/v1.0/gala-locutor-b.wav) usa metales sintéticos, bajo sincopado y batería a 120 pulsaciones por minuto. La música baja cuando interviene el robot. Cada jugador podrá regular música, efectos y presentador por separado.

| Tramo en la maqueta | Señal que debe entender el jugador |
|---|---|
| 0–8 s · [Cabecera](arte/audio/v1.0/entrada.wav) | Arranca el programa. Los metales dan paso al saludo. |
| 8–18 s · [Pregunta](arte/audio/v1.0/pregunta.wav) | Diez segundos de reloj. El pulso se refuerza durante los tres últimos. Cortar al confirmar todos. |
| 18–22 s · [Trampilla](arte/audio/v1.0/trampilla.wav) | Golpes de revelación, comentario y descenso cómico al caer. |
| 22–26 s · [Ruleta](arte/audio/v1.0/ruleta.wav) | Los clics se separan mientras el carrusel frena. La transición termina dentro del distrito. |
| 26–34 s · [Final](arte/audio/v1.0/final.wav) | El motivo de entrada regresa con un cierre de victoria. |

La maqueta enlaza momentos para escucharlos de corrido. En partida, la fase del servidor manda sobre el audio y el final solo suena al quinto punto. Faltan la adaptación de la [sala](arte/audio/v0.6/sala.wav) al nuevo motivo, los bucles jugables y la intensificación de muerte súbita.

El chiste va sobre el concurso o la situación. Ejemplos de frases:

- Si fallan todos, «Qué coordinación. Las cuatro trampillas a la vez». Adaptar el número a los participantes.
- Si solo uno acierta, «Un punto sin despeinarse. La grúa está decepcionada».
- Al volver de una caída, «¿Qué tal el sótano? Lo acabamos de pintar».

## 3. Reglas y casos límite

| Situación | Resolución de trabajo | Estado |
|---|---|---|
| Nadie acierta | Todos vuelven a sus puestos y llega otra pregunta sin punto. | GDD inicial |
| Solo uno acierta | Suma un punto directo, también si es el quinto. | Confirmado |
| Aciertan entre dos y cuatro | La ruleta elige al azar una prueba compatible. Solo los clasificados compiten. | Confirmado |
| Se alcanza el quinto punto | Final inmediato, clasificación y opción de revancha con los marcadores a cero. | Victoria confirmada |
| Nadie responde a tiempo | El silencio cuenta como fallo. Un envío fuera de plazo no modifica el resultado. | GDD inicial |
| Dos o más empatan en cabeza o caen juntos los últimos | Muerte súbita entre los empatados. Se aumenta la dificultad de la misma prueba hasta que haya un único ganador. | Confirmado |
| Sale un jugador | Se retira de la prueba. Si quedan al menos dos en la sala, siguen jugando. Si queda uno, se vuelve a la sala sin proclamar ganador. | Propuesta |
| Sale el anfitrión | El servidor asigna el botón de inicio al participante conectado más antiguo. | Propuesta |
| Se agotan las preguntas | Barajar otro ciclo dentro de los filtros y evitar repetir la última de inmediato cuando haya otra disponible. | Confirmado |

**Muerte súbita.** Si los últimos caen a la vez, se recolocan únicamente los empatados en salidas equivalentes. En Plaza Neón se reduce el tiempo para llegar al símbolo y en Puerto Grúa se acelera el giro. En pruebas de puntuación, vence quien deshaga primero la igualdad. Hay dos intentos de hasta 9 segundos, con 2,4 segundos de preparación cada uno. Si se agotan sin ganador, se anuncia el empate y se pasa a la siguiente pregunta sin repartir el punto. El desempate no concede un segundo punto ni permite que vuelva un eliminado anterior.

El servidor sortea una sola vez por ronda y todos ven el mismo resultado. Con dos pruebas, permitir una repetición y evitar tres iguales seguidas combina azar y variedad. No hay puntos por contestar antes, pérdida de puntos al caer ni eliminaciones permanentes.

## 4. Dos barrios jugables para la primera versión

| Distrito propuesto | Prueba y objetivo | Qué provoca la risa | Cómo se protege la igualdad |
|---|---|---|---|
| Mercado a la fuga | **Recogida de monedas.** En 24 s gana quien reúna más. | Dos concursantes corren hacia la misma moneda mientras otro recoge las del fondo. | Apariciones simétricas. Una moneda solo puede contarse una vez. |
| Plaza Neón | **Suelo de colores.** Un letrero anuncia un símbolo. Corre hasta una baldosa que lo tenga antes de que las demás se hundan. | Los muñecos corren en grupo y el suelo desaparece bajo sus pies. | Color más símbolo, destinos alcanzables, avisos comunes y espacio para que quepan todos en el suelo seguro. |

**Orden de desarrollo.** Se priorizan las pruebas con menos mecánicas nuevas tras construir la sala libre. El servidor decide los contactos y el resultado. Los rebotes y aspavientos se dibujan después. Solo ampliar el catálogo cuando se puedan terminar partidas con las dos primeras pruebas.

**Mercado a la fuga.** Al terminar, el marcador de monedas se convierte en un único punto para quien tenga más. En empate, se recoloca a los finalistas a igual distancia de una moneda central. Si el servidor detecta dos recogidas simultáneas, se repite la salida sin premiar el orden de conexión.

**Plaza Neón.** Gana el último en pie. En cada aviso debe existir al menos una casilla segura alcanzable desde la posición de cada participante. Si varias personas siguen en pie al acabar, se acorta el aviso para las siguientes baldosas.

### Personajes y caos

- Dirección visual aprobada. Humanos cabezones, bajos y rechonchos, manos grandes, piernas cortas y silueta low poly. Una base común con cuatro colores, símbolos y peinados.
- Al moverse se bambolean. Al aterrizar se aplastan un instante. La reacción exagerada nunca prolonga la pérdida de control en la siguiente ronda.

### Interacciones y cámaras

Se confirman las colisiones físicas, saltos, empujones, planchas y lanzamientos. La combinación por distrito y los tiempos de recuperación son propuestas para probar. La cámara depende de la prueba.

| Zona | Encuadre propuesto | Acciones y límites |
|---|---|---|
| Plaza Neón | Fijo y elevado. Todas las baldosas están a la vista. | Correr, chocar, empujar y lanzarse en plancha hacia una casilla. Una plancha termina con una pausa breve. |
| Mercado a la fuga | Fijo y elevado sobre una explanada despejada. | Recoger al pasar, correr, chocar y saltar. Probar el lanzamiento de pelotas blandas tras validar la recogida de monedas. |

En ambos distritos el contacto separa suavemente a los muñecos. Probar un empujón corto cada 3 s y 1 s de protección tras recibir un impulso para evitar cadenas. Una pelota recogida permite un solo lanzamiento y provoca un pequeño desplazamiento. Solo los concursantes activos pueden afectar a un rival. El objetivo es que un error se pueda corregir antes de caer. Comparar partidas con y sin interacción para ajustar el alcance.

### Qué hacen los que caen

**Participación confirmada (actualización en la versión jugable).** Quien cae pasa a ser un fantasma translúcido controlado con el ratón (visible solo para sí mismo salvo al actuar o reaccionar) con barra compacta (`Cambiar foco`, `👏` y `👻`). Puede colocarse a un lado de un rival y realizar acciones limitadas por el servidor: en Mercado a la fuga aparta monedas o empuja cada `4 s` (la moneda de desempate está protegida); en el resto de distritos dispone de acciones ilimitadas con recarga de `3 s` (empuje cercano o ráfaga radial en Lluvia de paquetes). Los escudos protegen a los rivales y los fantasmas nunca conceden puntos ni cambian el reloj directamente. El lanzamiento de tomates de goma descrito en el borrador inicial se retiró de la interfaz actual.

**Sin eventos aleatorios en esta versión.** La ruleta únicamente sortea la prueba. Se conservan las reglas anunciadas de cada distrito, incluido el aumento de dificultad durante la muerte súbita. Los espectadores no cambian las reglas.

### Expansión implementada en la miniciudad (14 distritos jugables)

Además de **Mercado a la fuga** (`0`), **Plaza Neón** (`1`) y **Lluvia de paquetes** (`2`), la versión actual (`main` `b7f7391`) consolida **Puerto Grúa** (`3`, sustituyendo el duplicado *Barrido municipal*), **Hora punta** (`4`) y los nueve distritos que antes figuraban como propuestas:

- **Rey del parque** (`5`): círculo dorado en movimiento continuo (trayectoria de Lissajous) en un parque remodelado con setos, bancos, jardineras y corona low-poly.
- **Memoria musical** (`6`): cuatro baldosas arcade amplias y espaciadas (`○`, `△`, `◆`, `♫`) con bombillas de progreso y respuesta visual/sonora; oscuras al iniciar la fase.
- **Obra exprés** (`7`): red de calles en miniatura 3×3 con parcelas, carritos y turbo con clic izquierdo (`1,8 s`).
- **Estallido en cadena** (`8`): bombas esféricas brillantes con transiciones suaves (`Color.lerp`) sin parpadeos bruscos y bombas aleatorias crecientes.
- **Salto de altura** (`9`): siete azoteas escalonadas más estrechas con plataformas móviles y barra giratoria.
- **Suelo en obras** (`10`): andamios y baldosas agrietadas que caen con oleada exterior y transición suave.
- **Vuelo rasante** (`11`): helicóptero controlado con ratón o WASD sobre una ciudad nocturna en 8 tiras rígidas con helipuertos integrados y proyectiles.
- **Bomba de confeti** (`12`): patata caliente con fuente central elástica, quioscos de globos, paneles de impulso y seis puntos de mecha suaves.
- **Alarma de incendios** (`13`): fachada vertical real de tres plantas con cámara frontal, un camión por jugador activo y chorro de agua visible solo desde el camión propio.

## 5. Preguntas, controles y ritmo

**Dificultad y temáticas.** El anfitrión selecciona Fácil, Media, Difícil o Mixta y una o varias de las doce temáticas. La sala muestra la selección y cuántas preguntas quedan disponibles. Con menos de 17 se propone avisar antes de empezar y permitir seguir si hay al menos una. En Mixta el objetivo es 50 % fáciles, 30 % medias y 20 % difíciles. Para evitar repetir preguntas prematuramente, se propone mantener el reparto por bloques de diez cuando los filtros lo permitan. El [plan de preguntas](Preguntas.md) incluye las doce temáticas y los casos con pocas coincidencias.

**Reloj compartido.** Los ocho formatos y todos los niveles tienen un máximo inicial de 10 segundos. El reloj empieza con la pregunta visible y los recursos listos. La ronda se cierra antes si confirman todos. Registrar respuestas en blanco y tiempo de confirmación por formato y nivel, especialmente en anagramas y huecos. Ajustar el plazo solo después de probarlo.

**Formatos confirmados.** El banco conserva las cuatro modalidades originales y suma retos visuales, banderas, imágenes y operaciones. Objetivo de 300 preguntas en castellano. El reparto por formato es provisional.

| Formato | Ejemplo | Entrada | Cantidad inicial |
|---|---|---|---|
| Test | ¿Cuál es la capital de Australia? | Cuatro opciones | 98 |
| Completar palabra | Capital de Australia, C _ N B _ R R A | Escribir A y E | 44 |
| Verdadero o falso | Los pulpos tienen tres corazones. | Dos botones | 48 |
| Anagrama | F A J I R A, un animal de cuello largo | Escribir JIRAFA | 30 |
| Reto visual | ¿Qué figura falta en la secuencia? | Elegir un símbolo | 20 |
| Bandera | ¿De qué país es esta bandera? | Elegir país | 12 |
| Imagen | ¿Qué monumento aparece en la foto? | Elegir nombre | 30 |
| Operación matemática | ¿Cuánto es 7 × 6 − 8? | Escribir 34 | 18 |

Los ejemplos de Australia son alternativas para ilustrar la interfaz. Evitar que una pregunta revele otra en la misma partida. Ignorar diferencias de mayúsculas y tildes conservando la distinción entre N y Ñ. Usar imágenes propias o con licencia compatible, registrar su procedencia y precargarlas antes de abrir la pregunta. Si la imagen no carga para alguien, sustituir la pregunta para todos sin consumir tiempo ni marcar fallos.

**Controles actuales para ordenador.** Clic o teclas `1` a `4` para elegir, teclado para escribir, `Intro` para confirmar, `WASD` o flechas para moverse, `Espacio` para saltar, `Mayús` para la plancha y **clic izquierdo del ratón** como acción principal (empujar, lanzar pelota, turbo, colocar bomba o disparar agua según el distrito). En **Vuelo rasante** se pilota con ratón o `WASD`, y en **Alarma de incendios** se apunta y hace clic sobre las ventanas de la fachada vertical. Durante una pregunta, escribir nunca mueve el avatar.

**Qué significa 40/60.** Proponemos medir el tiempo activo del concurso en preguntas y pruebas, excluyendo presentaciones, viajes y resultados. No altera el valor del punto. Medir aparte el tiempo que cada jugador pasa como espectador.

Con 10 preguntas de 10 segundos y 6 pruebas de 24 segundos, el reparto sería 41 % y 59 %. Si solo hay 4 pruebas, cambia a 51 % y 49 %. Con dos jugadores, los dos deben acertar para que haya duelo. Probar primero preguntas asequibles y cierre al confirmar todos. Si hay pocas pruebas, ajustar dificultad y tiempos conservando el punto directo.

Una ronda completa sin prórroga puede ocupar 47 segundos. Cinco a diecisiete rondas puntuables dan entre 3 min 55 s y 13 min 19 s si todas duran ese tiempo. Las rondas sin punto y los desempates pueden alargar la partida. El objetivo inicial de 5 a 15 minutos requiere pruebas.

## 6. Gala final y premios

Tras el quinto punto, primero se celebra la victoria y después se muestran la clasificación, las estadísticas y los premios humorísticos. Se propone una única pantalla de resultados que permita pedir revancha sin esperar a que pasen todas las animaciones.

| Premio propuesto | Criterio de la partida |
|---|---|
| La copa | Primer concursante que llega a cinco puntos. |
| Enciclopedia con patas | Más preguntas acertadas, incluidas las de punto directo. |
| Cliente del sótano | Más caídas por trampilla al fallar o dejar pasar el tiempo. |
| Manos inquietas | Más empujones que hicieron moverse a otro concursante en una prueba. |
| A mi ritmo | Mayor tiempo medio hasta confirmar, contando solo respuestas enviadas. |
| Visto y no visto | Menos pruebas de supervivencia terminadas en pie entre quienes hayan jugado al menos una. |
| Tomate de oro | Más tomates lanzados desde la grada. |

Propuesta de reparto. Compartir los premios empatados, ocultar los que no tengan datos o no distingan a nadie y excluir los ensayos de la sala. El servidor cuenta cada acción una sola vez. Los premios no suman puntos. Al pedir revancha se borran las cifras y se conservan los avatares.

## 7. Límites y decisiones pendientes

La prioridad es una partida web completa con sala, preguntas, trampillas, ruleta, transición a dos zonas, espectadores, victoria y revancha. Se quedan fuera del MVP las cuentas, tienda, clasificación persistente, exploración libre, físicas de cuerpo completo, modos por equipos y lanzamiento comercial.

Para el primer ensayo quedan la fatiga del locutor B, el ajuste del aviso de repetición, la duración de los desempates, los controles por distrito, el proveedor de alojamiento y las horas disponibles. Los requisitos verificables están en la [especificación](Requisitos.md).

## Historial

| Versión | Cambios |
|---|---|
| 0.1 | Concepto inicial, reglas, preguntas, minijuegos, arquitectura, tecnologías y planificación. |
| 0.2 · 12/12/2026 | Se adopta el navegador por el plazo y la experiencia del equipo. Se fijan cinco puntos, cuatro esquinas, ruleta y miniciudad. Se propone un alcance reducido para probar el ritmo 40/60. |
| 0.3 · 12/12/2026 | Se confirma el punto directo y se incorporan primeros planos simultáneos, presentador robot, cámaras por prueba, contacto físico y ocho formatos de pregunta. Se plantean dos grados de participación del público. |
| 0.4 · 12/12/2026 | Se aprueba el nombre, la estética, la ciudad estadounidense de juguete, el vestuario, la revelación comentada y la muerte súbita. Se descartan los eventos aleatorios por ahora. Se presentan alternativas de minijuego. |
| 0.5 · 12/12/2026 | Arte aprobado, sala libre, prioridad por facilidad de implementación, reloj de 10 s, dificultad por sala, balbuceo electrónico y gala de premios. |
| 0.6 · 12/12/2026 | Banco previsto de 100 preguntas, 12 temas seleccionables, Mixta 50/30/20, grada interactiva, música, registro grave del robot y acceso por internet y LAN. |
| 1.0 · 12/12/2026 | Banco objetivo de 300 preguntas, aviso y reciclado filtrado, locutor B y primera maqueta de concurso. |
| 1.1 · 19/12/2026 | Versión integrada con 14 distritos jugables (`Puerto Grúa` consolida `Barrido municipal`), música de entrada sincronizada con voto para saltar, ruleta horizontal de 3 cuadrantes (`4,2 s`), fantasma translúcido, clic izquierdo como acción principal y suavizado a FPS nativos. |
