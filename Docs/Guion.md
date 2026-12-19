# Don't Fall! · Defensa del Checkpoint 3

**Duración prevista 10:00.** Diapositivas en inglés y exposición en español. Cada integrante dispone de 3:20, incluida la demostración. Las indicaciones en cursiva no se leen.

| Ponente | Diapositivas | Tramos |
| --- | --- | --- |
| Binhao | 1–3 y 10 | 0:00–2:20 y 9:00–10:00 |
| Daniel | 4–5 y 7 | 2:20–4:40 y 6:40–7:40 |
| Marcos | 6 y 8–9 | 4:40–6:40 y 7:40–9:00 |

## Antes de presentar

1. Binhao prepara el portátil con Node 24, ejecuta `npm run build`, `npm run preflight` y `npm run lan`. Daniel y Marcos acceden a la dirección privada que imprime el servidor y se unen por código. Entrad en la sala antes de empezar el cronómetro.
2. En la sala, Binhao selecciona Cultura general, Mixta y Ensayo · Empezar con Australia. Activa el icono del monitor en la pantalla proyectada. Usad las teclas 1 a 4 según el orden que aparezca. Una pulsación envía la respuesta.
3. Binhao y Daniel eligen Canberra. Marcos elige Sídney. El primer minijuego es aleatorio. Dejad preparada la ventana del juego para cambiar con Alt+Tab. Durante la demo Marcos narra y los demás juegan.
4. Si hay empate, Marcos puede decir «Solo repiten quienes han empatado en cabeza. Si después de dos intentos siguen empatados, nadie puntúa». Si la ronda sigue a las 6:25, volved a la presentación sin esperar el resultado. Si acaba pronto, mostrad el marcador y dejad que se vea el regreso del tercer jugador.
5. Si falla la LAN, usad una partida local ya preparada en otra ventana con bots. Con `npm start` se abre en http://127.0.0.1:3173. En Probar minijuegos elegid Puerto Grúa. Aclarad que es una práctica y sustituid el texto de la demo por una explicación de los saltos y el empuje. Si no está lista en 15 segundos, explicad la ronda con la diapositiva 6. Volved a la 7 a las 6:40.
6. Ensayad una vez con cronómetro. Los tiempos se han calculado a partir del texto. No equivalen a un ensayo oral medido.

## 1. El concurso · Binhao · 0:00–0:35

*Proyecta la portada. Lanza la pregunta al público y deja dos segundos para pensar.*

¿Cuál es la capital de Australia? Pensad la respuesta, pero no la digáis todavía. Imaginad que dos personas de esta clase aciertan al mismo tiempo. ¿Quién se lleva el punto? En nuestro juego, todavía nadie. Esas dos personas se van a disputar el punto en una ciudad en miniatura. Somos Binhao, Daniel y Marcos y esto es Don't Fall!, un concurso que se juega desde el navegador.

## 2. El problema · Binhao · 0:35–1:25

*Señala al concursante. Explica las tres salidas de una pregunta sin revelar Canberra.*

Cuando jugamos entre amigos, a veces sabemos desde la primera ronda quién va a ganar. En un concurso de preguntas suele destacar quien más sabe del tema. En un juego de habilidad tiene ventaja quien lleva más tiempo jugando. Queríamos que en la misma partida hubiera ocasiones para los dos perfiles.

Por eso decidimos que, si nadie acierta, el punto queda desierto. Si acierta una sola persona, se lo lleva directamente. Y si aciertan varias, tienen que competir entre ellas. Quien falla cae por una trampilla, puede participar desde la grada y vuelve a jugar en la siguiente pregunta. Gana quien llegue antes a cinco puntos.

## 3. Planificación · Binhao · 1:25–2:20

*Señala Puerto Grúa como ejemplo de reducción de alcance. Pasa la palabra a Daniel.*

El riesgo al empezar era dedicar todo el tiempo a crear minijuegos y llegar al final sin poder jugar una partida. Así que el primer objetivo fue que dos navegadores entraran en la misma sala, respondieran a una pregunta y vieran el mismo marcador. Después añadimos una prueba completa y la revancha.

Con esa base pudimos trabajar en paralelo. Daniel participó en las herramientas de práctica y en la revisión de preguntas. Marcos trabajó en los espectadores y los bots. Yo coordiné la integración y las decisiones sobre el plató y el sonido.

También recortamos alcance. Dos pruebas tenían una barra giratoria muy parecida y las reunimos en Puerto Grúa. Daniel, ¿cómo conseguimos que los tres veamos el mismo resultado?

## 4. Arquitectura lógica · Daniel · 2:20–3:25

*Recorre el diagrama de izquierda a derecha y vuelve con el resultado. No leas cada componente.*

Vamos a seguir una respuesta desde que alguien pulsa una tecla. A la izquierda está el navegador. Ahí dibujamos los personajes con Three.js y recogemos lo que hace el jugador. En el centro está Socket.IO, que mantiene la comunicación con la sala. Y a la derecha tenemos el servidor, que decide si acepta esa respuesta.

Por ejemplo, si el reloj de mi pantalla va un poco retrasado y envío la respuesta después del límite de diez segundos, el servidor la rechaza. También comprueba que pertenezco a esa sala y que no he contestado ya.

Mientras la pregunta está abierta, los demás pueden saber que he respondido, pero no qué he elegido. Al cerrar, todos reciben el resultado. Con la ruleta hacemos algo parecido. El servidor elige una prueba y cada navegador anima la ruleta hasta esa misma prueba.

## 5. Arquitectura física · Daniel · 3:25–4:40

*Distingue el ordenador que sirve el juego del jugador que dirige la sala. A las 4:35 deja preparada la ventana del juego.*

Ahora vamos a situar esas piezas en el aula. Un portátil ejecuta Node.js y sirve el juego por la red local. En los demás ordenadores abrimos la dirección de ese portátil y escribimos el código de la sala. Los invitados solo necesitan un navegador. Elegimos esta solución porque así podíamos probar cambios entre los tres sin instalar el juego en cada equipo.

Conviene distinguir dos funciones. El anfitrión es el jugador que puede iniciar la partida. Si pierde la conexión, otro puede asumir ese control. El portátil que ejecuta el servidor, en cambio, tiene que seguir encendido.

Las trescientas preguntas se leen de un archivo privado. Las partidas viven en memoria y se pierden si reiniciamos el proceso. Para un concurso de unos minutos aceptamos ese límite. Si se corta una conexión, reservamos el puesto durante doce segundos para que el jugador pueda volver.

Ya lo probamos juntos en la red local. Marcos os va a enseñar una ronda.

## 6. Demostración en directo · Marcos · 4:40–6:40

*4:40 presenta la demo. 4:52 cambia al juego. 5:05 pulsa Empezar. 5:12 responde. 5:30–6:00 juega. 6:00–6:25 enseña el resultado. 6:40 vuelve a la diapositiva 7.*

Vamos a resolver la pregunta del principio. Hemos preparado la primera pregunta para que veáis qué pasa cuando dos personas aciertan. La prueba que salga después sí será aleatoria.

Aquí estamos los tres en la sala. Fijaos en los avatares y en el marcador. Binhao, dale a empezar.

La cámara recorre el plató y se acerca a los concursantes. Tenemos diez segundos. Yo voy a elegir Sídney. Mirad qué pasa cuando todos hemos contestado.

La capital es Canberra. Binhao y Daniel han acertado y a mí se me abre la trampilla. Ahora la ruleta decide dónde se van a jugar el punto.

Mientras compiten, puedo seguir a un jugador o enviar una reacción desde la grada. Voy a hacerlo para que lo veáis.

Fijaos en el marcador. Los tres recibimos el mismo resultado y en la pregunta siguiente yo vuelvo a participar. Esta es la ronda que usamos como unidad de trabajo. Daniel os va a contar cómo ampliamos el juego con ayuda de la inteligencia artificial.

## 7. Proceso con IA · Daniel · 6:40–7:40

*Vuelve a las diapositivas. Relaciona la imagen de Vuelo rasante con el reparto del trabajo.*

Utilizamos Codex y Gemini Neon a través de Antigravity. Lo primero era fijar el comportamiento que queríamos comprobar. Por ejemplo, si una ronda termina en empate, solo pueden volver a jugar los que empataron en cabeza y como máximo se reparte un punto.

Después dividimos el desarrollo en tareas independientes. Un agente podía trabajar en las reglas y los gráficos de Vuelo rasante mientras otro preparaba las pruebas del parque. La integración tenía que respetar los mismos controles de sala, el mismo reloj y el mismo sistema de puntuación.

Para revisar los cambios usamos ramas y solicitudes de revisión en GitHub. GitHub Actions ejecutaba las pruebas y compilaba el juego. Con Playwright podíamos abrir varios navegadores y comparar lo que veían. Marcos os enseña qué conseguimos comprobar y qué se nos escapó.

## 8. Pruebas · Marcos · 7:40–8:15

*Distingue las 177 pruebas automáticas de las sesiones de navegador y la partida LAN.*

Pasaron las 177 pruebas automáticas. Entre otras cosas, comprobamos que una respuesta fuera de plazo se rechaza y que dos salas no se mezclan. Además, abrimos los catorce minijuegos en Chrome con tres bots y comparamos los marcadores de varios navegadores. También jugamos nosotros tres en red local y la partida funcionó bien. Pero al mirar la ceremonia final encontramos un fallo que las pruebas anteriores no detectaban.

## 9. Lección aprendida · Marcos · 8:15–9:00

*Señala el podio corregido. Explica que la captura procede de una prueba controlada. Da paso a Binhao.*

El ganador era correcto, pero a veces aparecía solo. El juego seguía ocultando a los eliminados del último minijuego cuando ya tocaba subir al podio. Una prueba que solo mirase la puntuación habría pasado igualmente.

Reprodujimos el caso con dos participantes. Esperábamos dos identificadores visibles y solo aparecía uno. Corregimos la escena para que utilizara la lista completa de la sala y repetimos la prueba con dos, tres y cuatro jugadores. Aquí veis el resultado con cuatro. La lección fue comprobar también lo que ve cada persona. Binhao, ¿qué medirías en la siguiente versión?

## 10. Valor y próximos pasos · Binhao · 9:00–10:00

*Cierra mirando al público. Deja un breve margen antes del minuto diez.*

Mediría cuánto tiempo pasa cada jugador mirando en vez de jugar. Nos planteamos dedicar aproximadamente un cuarenta por ciento del tiempo activo a preguntas y un sesenta por ciento a minijuegos. Pero si en cinco rondas solo acierta la misma persona, puede ganar sin que aparezca ni un minijuego. Por eso ese reparto sigue siendo un objetivo.

La siguiente prueba sería comparar grupos de dos, tres y cuatro personas. Si vemos que muy pocas llegan juntas a la ruleta, ajustaríamos la dificultad de las preguntas.

Para una clase o un grupo de amigos, el valor está en poder organizar otro concurso con los mismos equipos, cambiar de tema y volver a jugar. Empezamos preguntando quién gana cuando dos personas aciertan. En Don't Fall!, ahí empieza la competición. Muchas gracias.
